import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as cloudfront from 'aws-cdk-lib/aws-cloudfront';
import * as origins from 'aws-cdk-lib/aws-cloudfront-origins';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as route53 from 'aws-cdk-lib/aws-route53';
import * as targets from 'aws-cdk-lib/aws-route53-targets';
import * as acm from 'aws-cdk-lib/aws-certificatemanager';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import * as custom_resources from 'aws-cdk-lib/custom-resources';
import { Config } from '../bin/config';

export class StorageStack extends cdk.Stack {
  public readonly mediaBucket: s3.IBucket;
  public readonly thumbnailBucket: s3.IBucket;
  public readonly hlsBucket: s3.IBucket;
  public readonly appDistributionBucket: s3.IBucket;
  public readonly adminPortalBucket: s3.IBucket;
  public readonly viewerPortalBucket: s3.IBucket;
  public readonly distribution: cloudfront.IDistribution;
  public readonly keyGroup: cloudfront.KeyGroup;
  public readonly publicKey: cloudfront.PublicKey;

  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // 1. Buckets
    this.mediaBucket = new s3.Bucket(this, 'MediaSourceBucket', {
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      eventBridgeEnabled: true,
      lifecycleRules: [{
        abortIncompleteMultipartUploadAfter: cdk.Duration.days(7),
      }],
      cors: [{
        allowedMethods: [s3.HttpMethods.GET, s3.HttpMethods.PUT, s3.HttpMethods.POST],
        allowedOrigins: ['*'],
        allowedHeaders: ['*'],
        exposedHeaders: ['ETag'], // Mandatory for Multipart Uploads to read ETag in the browser
      }],
    });

    this.thumbnailBucket = new s3.Bucket(this, 'ThumbnailBucket', {
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      cors: [{
        allowedMethods: [s3.HttpMethods.GET],
        allowedOrigins: ['*'],
        allowedHeaders: ['*'],
      }],
    });

    this.hlsBucket = new s3.Bucket(this, 'HlsOutputBucket', {
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
      cors: [{
        allowedMethods: [s3.HttpMethods.GET],
        allowedOrigins: ['*'],
        allowedHeaders: ['*'],
      }],
    });

    this.appDistributionBucket = new s3.Bucket(this, 'AppDistributionBucket', {
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
    });

    this.adminPortalBucket = new s3.Bucket(this, 'AdminPortalBucket', {
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
    });

    // Principal Strategy: Public Viewer Bucket (The Scroll Web)
    this.viewerPortalBucket = new s3.Bucket(this, 'ViewerPortalBucket', {
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
    });

    // 2. Custom Domain & SSL Certificate Provisioning
    let certificate: acm.ICertificate | undefined;
    let hostedZone: route53.IHostedZone | undefined;

    if (Config.useCustomDomain && Config.domainName) {
      hostedZone = route53.HostedZone.fromLookup(this, 'HostedZone', {
        domainName: Config.domainName,
      });

      certificate = new acm.Certificate(this, 'CustomDomainCertificate', {
        domainName: Config.domainName,
        subjectAlternativeNames: [`*.${Config.domainName}`],
        validation: acm.CertificateValidation.fromDns(hostedZone),
      });
    }

    // 3. CloudFront OAC
    const oac = new cloudfront.CfnOriginAccessControl(this, 'StreamingOAC', {
      originAccessControlConfig: {
        name: 'Alexandria-OAC-Integrated',
        originAccessControlOriginType: 's3',
        signingBehavior: 'always',
        signingProtocol: 'sigv4',
      },
    });

    // Generate the signer once at deployment time and retain it across CDK synths.
    const privateKeyParameterName = '/alexandria/cloudfront/hls-private-key-v2';
    const keyMaterialHandler = new lambda.Function(this, 'HlsSigningKeyMaterialHandler', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      timeout: cdk.Duration.seconds(30),
      code: lambda.Code.fromInline(`
        const { SSMClient, GetParameterCommand, PutParameterCommand } = require('@aws-sdk/client-ssm');
        const { generateKeyPairSync, createPublicKey } = require('crypto');
        const ssm = new SSMClient({});

        exports.handler = async (event) => {
          if (event.RequestType === 'Delete') {
            return { PhysicalResourceId: 'alexandria-hls-signing-key' };
          }

          const parameterName = event.ResourceProperties.ParameterName;
          let privateKey;
          try {
            const existing = await ssm.send(new GetParameterCommand({ Name: parameterName }));
            privateKey = existing.Parameter.Value;
          } catch (error) {
            if (error.name !== 'ParameterNotFound') throw error;
            const generated = generateKeyPairSync('rsa', {
              modulusLength: 2048,
              publicKeyEncoding: { type: 'spki', format: 'pem' },
              privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
            });
            privateKey = generated.privateKey;
            await ssm.send(new PutParameterCommand({
              Name: parameterName,
              Type: 'String',
              Value: privateKey,
              Overwrite: true
            }));
          }

          const publicKey = createPublicKey(privateKey).export({
            type: 'spki',
            format: 'pem'
          }).toString();
          return {
            PhysicalResourceId: 'alexandria-hls-signing-key',
            Data: { PublicKey: publicKey }
          };
        };
      `),
    });
    keyMaterialHandler.addToRolePolicy(new iam.PolicyStatement({
      actions: ['ssm:GetParameter', 'ssm:PutParameter'],
      resources: [this.formatArn({
        service: 'ssm',
        resource: 'parameter',
        resourceName: 'alexandria/cloudfront/hls-private-key-v2',
      })],
    }));
    const keyMaterialProvider = new custom_resources.Provider(this, 'HlsSigningKeyMaterialProvider', {
      onEventHandler: keyMaterialHandler,
    });
    const keyMaterial = new cdk.CustomResource(this, 'HlsSigningKeyMaterial', {
      serviceToken: keyMaterialProvider.serviceToken,
      properties: { ParameterName: privateKeyParameterName },
    });

    // Use a new logical ID to replace any key resource whose generated material changed per synth.
    this.publicKey = new cloudfront.PublicKey(this, 'HlsSigningPublicKeyV2', {
      encodedKey: keyMaterial.getAttString('PublicKey'),
      comment: 'Alexandria CloudFront HLS Signing Public Key',
    });

    this.keyGroup = new cloudfront.KeyGroup(this, 'HlsTrustedKeyGroup', {
      items: [this.publicKey],
      comment: 'Alexandria CloudFront HLS Trusted Key Group',
    });

    // Store the CloudFront key ID for the Scribe Lambda; the private key is persisted by the custom resource.
    new ssm.StringParameter(this, 'HlsKeyPairIdParam', {
      parameterName: '/alexandria/cloudfront/key-pair-id',
      stringValue: this.publicKey.publicKeyId,
    });

    // 4. Edge Functions (The Scribe's Gate)
    const rewriteFunction = new cloudfront.Function(this, 'RewritePath', {
      code: cloudfront.FunctionCode.fromInline(`
        function handler(event) {
          var request = event.request;
          var uri = request.uri;

          // Handle Thumbnails
          if (uri.startsWith('/thumbnails/')) {
            request.uri = uri.replace('/thumbnails/', '/');
          }
          // Handle HLS
          if (uri.startsWith('/hls/')) {
            request.uri = uri.replace('/hls/', '/');
          }
          // Handle Downloads
          if (uri.startsWith('/download/')) {
            request.uri = uri.replace('/download/', '/');
          }
          // Handle Raw Media (Consistency Refactor)
          if (uri.startsWith('/media/')) {
            request.uri = uri.replace('/media/', '/');
          }

          // Handle Demetrius (Admin Portal)
          if (uri === '/admin' || uri.startsWith('/admin/')) {
            request.uri = uri.replace('/admin/', '/');
            if (request.uri === '/admin') request.uri = '/';
            if (!request.uri.includes('.')) {
              request.uri = '/index.html';
            }
          }

          // Handle The Scroll (Viewer Portal - Root)
          // For all other requests, if no file extension, serve index.html
          if (!uri.startsWith('/admin/') && !uri.startsWith('/media/') &&
              !uri.startsWith('/hls/') && !uri.startsWith('/thumbnails/') &&
              !uri.startsWith('/download/') && !uri.includes('.')) {
            request.uri = '/index.html';
          }

          return request;
        }
      `),
    });

    const hlsCorsPolicy = new cloudfront.ResponseHeadersPolicy(this, 'HlsCorsPolicy', {
      corsBehavior: {
        accessControlAllowCredentials: true,
        accessControlAllowHeaders: ['Accept', 'Content-Type', 'If-Range', 'Range'],
        accessControlAllowMethods: ['GET', 'HEAD', 'OPTIONS'],
        accessControlAllowOrigins: [
          `https://${Config.domainName}`,
          `https://www.${Config.domainName}`,
        ],
        accessControlMaxAge: cdk.Duration.hours(1),
        originOverride: true,
      },
    });

    // 5. Unified Distribution
    this.distribution = new cloudfront.Distribution(this, 'StreamingDistribution', {
      comment: 'Unified CDN for Alexandria+ Ecosystem',
      domainNames: Config.useCustomDomain && Config.domainName
        ? [Config.domainName, `www.${Config.domainName}`]
        : undefined,
      certificate: certificate,
      // Default: The Scroll (Web Viewer)
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(this.viewerPortalBucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
        functionAssociations: [{
          function: rewriteFunction,
          eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
        }],
      },
      additionalBehaviors: {
        '/media/*': {
          origin: origins.S3BucketOrigin.withOriginAccessControl(this.mediaBucket),
          viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
          cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
          responseHeadersPolicy: hlsCorsPolicy,
          trustedKeyGroups: [this.keyGroup],
          functionAssociations: [{
            function: rewriteFunction,
            eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
          }],
        },
        '/thumbnails/*': {
          origin: origins.S3BucketOrigin.withOriginAccessControl(this.thumbnailBucket),
          viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
          cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
          functionAssociations: [{
            function: rewriteFunction,
            eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
          }],
        },
        '/hls/*': {
          origin: origins.S3BucketOrigin.withOriginAccessControl(this.hlsBucket),
          viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
          cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
          responseHeadersPolicy: hlsCorsPolicy,
          trustedKeyGroups: [this.keyGroup],
          functionAssociations: [{
            function: rewriteFunction,
            eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
          }],
        },
        '/download/*': {
          origin: origins.S3BucketOrigin.withOriginAccessControl(this.appDistributionBucket),
          viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
          cachePolicy: cloudfront.CachePolicy.CACHING_DISABLED,
          functionAssociations: [{
            function: rewriteFunction,
            eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
          }],
        },
        '/admin/*': {
          origin: origins.S3BucketOrigin.withOriginAccessControl(this.adminPortalBucket),
          viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
          cachePolicy: cloudfront.CachePolicy.CACHING_DISABLED,
          functionAssociations: [{
            function: rewriteFunction,
            eventType: cloudfront.FunctionEventType.VIEWER_REQUEST,
          }],
        }
      }
    });

    // Route 53 Alias Records
    if (Config.useCustomDomain && hostedZone) {
      new route53.ARecord(this, 'ApexAliasRecord', {
        zone: hostedZone,
        target: route53.RecordTarget.fromAlias(new targets.CloudFrontTarget(this.distribution)),
      });

      new route53.ARecord(this, 'WwwAliasRecord', {
        zone: hostedZone,
        recordName: 'www',
        target: route53.RecordTarget.fromAlias(new targets.CloudFrontTarget(this.distribution)),
      });
    }

    // OAC Attachment (L1 Escape Hatch)
    const cfnDistribution = this.distribution.node.defaultChild as cloudfront.CfnDistribution;
    // Indices: 0:Default(Viewer), 1:Media, 2:Thumbnails, 3:HLS, 4:Download, 5:Admin
    const origins_list = [0, 1, 2, 3, 4, 5];
    origins_list.forEach(i => {
        cfnDistribution.addPropertyOverride(`DistributionConfig.Origins.${i}.OriginAccessControlId`, oac.attrId);
        cfnDistribution.addPropertyOverride(`DistributionConfig.Origins.${i}.S3OriginConfig.OriginAccessIdentity`, '');
    });

    // 6. Bucket Policies
    const allowCloudFront = (bucket: s3.IBucket) => {
        bucket.addToResourcePolicy(new iam.PolicyStatement({
            actions: ['s3:GetObject'],
            resources: [bucket.arnForObjects('*')],
            principals: [new iam.ServicePrincipal('cloudfront.amazonaws.com')],
            conditions: {
                StringEquals: {
                    'AWS:SourceArn': `arn:aws:cloudfront::${this.account}:distribution/${this.distribution.distributionId}`,
                },
            },
        }));
    };

    allowCloudFront(this.mediaBucket);
    allowCloudFront(this.thumbnailBucket);
    allowCloudFront(this.hlsBucket);
    allowCloudFront(this.appDistributionBucket);
    allowCloudFront(this.adminPortalBucket);
    allowCloudFront(this.viewerPortalBucket);

    new cdk.CfnOutput(this, 'CloudFrontDomain', { value: this.distribution.distributionDomainName });
    new cdk.CfnOutput(this, 'AppDistributionBucketName', { value: this.appDistributionBucket.bucketName });
    new cdk.CfnOutput(this, 'AdminBucketName', { value: this.adminPortalBucket.bucketName });
    new cdk.CfnOutput(this, 'ViewerBucketName', { value: this.viewerPortalBucket.bucketName });
    new cdk.CfnOutput(this, 'DistributionId', { value: this.distribution.distributionId });
  }
}
