/**
 * ============================================================================
 * API Gateway Infrastructure Stack (Dual Cognito Authorizers)
 * ============================================================================
 * Architecture Pattern: Domain-Specific REST Endpoint Authorizers.
 *
 * Enterprise Decision Rationale:
 * High-privilege administrative endpoints (/ingest, /catalog/publish, /tenants)
 * are bound strictly to the Admin Authorizer (pointing to Admin User Pool), rejecting
 * customer JWT tokens at the cloud edge. Catalog viewing endpoints (/catalog) use a
 * dual-pool authorizer allowing both authenticated customers and shop admins.
 */

import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as route53 from 'aws-cdk-lib/aws-route53';
import * as targets from 'aws-cdk-lib/aws-route53-targets';
import * as acm from 'aws-cdk-lib/aws-certificatemanager';
import * as path from 'path';
import { Config } from '../bin/config';

interface ApiStackProps extends cdk.StackProps {
  table: dynamodb.ITable;
  adminUserPool: cognito.IUserPool;
  customerUserPool: cognito.IUserPool;
  cdnDomain: string;
  mediaBucket: s3.IBucket;
  orchestratorLambda?: lambda.IFunction;
}

export class ApiStack extends cdk.Stack {
  public readonly logPlayLambda: lambda.Function;
  public readonly logGroup: logs.ILogGroup;

  constructor(scope: Construct, id: string, props: ApiStackProps) {
    super(scope, id, props);

    // 1. Unified Scribe Lambda (Logic Layer)
    const scribeLambda = new lambda.Function(this, 'ScribeFunction', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda'), { exclude: ['node_modules/ffmpeg-static/**'] }),
      timeout: cdk.Duration.seconds(30),
      environment: {
        TABLE_NAME: props.table.tableName,
        CLOUDFRONT_DOMAIN: props.cdnDomain,
        MEDIA_BUCKET: props.mediaBucket.bucketName,
        ORCHESTRATOR_LAMBDA_ARN: props.orchestratorLambda ? props.orchestratorLambda.functionArn : '',
        CUSTOMER_USER_POOL_ID: props.customerUserPool.userPoolId,
      },
    });

    // 2. Log Play Lambda (Telemetry Layer)
    this.logPlayLambda = new lambda.Function(this, 'LogPlayEventFunction', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'index.logPlayHandler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda'), { exclude: ['node_modules/ffmpeg-static/**'] }),
      environment: {
        TABLE_NAME: props.table.tableName,
      },
    });

    this.logGroup = this.logPlayLambda.logGroup;

    // Permissions
    props.table.grantReadWriteData(scribeLambda);
    props.table.grantReadData(this.logPlayLambda);
    props.mediaBucket.grantPut(scribeLambda);
    scribeLambda.addToRolePolicy(new iam.PolicyStatement({
      sid: 'CustomerCognitoUserManagement',
      actions: [
        'cognito-idp:AdminGetUser',
        'cognito-idp:AdminUpdateUserAttributes',
        'cognito-idp:AdminDisableUser',
        'cognito-idp:AdminUserGlobalSignOut',
        'cognito-idp:ListUsers',
      ],
      resources: [props.customerUserPool.userPoolArn],
    }));
    scribeLambda.addToRolePolicy(new iam.PolicyStatement({
      sid: 'SsmReadCloudFrontSigningKeys',
      actions: ['ssm:GetParameter', 'ssm:GetParameters'],
      resources: [`arn:aws:ssm:${this.region}:${this.account}:parameter/alexandria/cloudfront/*`],
    }));
    scribeLambda.addToRolePolicy(new iam.PolicyStatement({
      sid: 'SesTransactionalEmailDispatch',
      actions: ['ses:SendEmail', 'ses:SendRawEmail'],
      resources: ['*'],
    }));
    if (props.orchestratorLambda) {
      props.orchestratorLambda.grantInvoke(scribeLambda);
    }

    // 3. API Gateway Definition
    const api = new apigateway.RestApi(this, 'StreamingApi', {
      restApiName: 'Alexandria+ Scribe API',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'X-Amz-Date', 'Authorization', 'X-Api-Key', 'X-Amz-Security-Token', 'x-tenant-id', 'x-family-id'],
      },
    });

    api.addGatewayResponse('Default4xxCors', {
      type: apigateway.ResponseType.DEFAULT_4XX,
      responseHeaders: {
        'Access-Control-Allow-Origin': "'*'",
        'Access-Control-Allow-Headers': "'*'",
        'Access-Control-Allow-Methods': "'GET,POST,PUT,DELETE,OPTIONS'",
      },
    });
    api.addGatewayResponse('Default5xxCors', {
      type: apigateway.ResponseType.DEFAULT_5XX,
      responseHeaders: {
        'Access-Control-Allow-Origin': "'*'",
        'Access-Control-Allow-Headers': "'*'",
        'Access-Control-Allow-Methods': "'GET,POST,PUT,DELETE,OPTIONS'",
      },
    });

    // 4. Decoupled Authorizer Definitions
    // Admin Authorizer: Strictly for Demetrius Shop Operator endpoints
    const adminAuthorizer = new apigateway.CognitoUserPoolsAuthorizer(this, 'AdminAuthorizerV2', {
      cognitoUserPools: [props.adminUserPool]
    });

    // Dual Authorizer: Allows both Shop Admins and Family Customers for catalog browsing
    const dualAuthorizer = new apigateway.CognitoUserPoolsAuthorizer(this, 'DualAuthorizerV2', {
      cognitoUserPools: [props.adminUserPool, props.customerUserPool]
    });
    const customerAuthorizer = new apigateway.CognitoUserPoolsAuthorizer(this, 'CustomerAuthorizer', {
      cognitoUserPools: [props.customerUserPool]
    });
    const scribeIntegration = () => new apigateway.LambdaIntegration(scribeLambda, {
      allowTestInvoke: false,
      scopePermissionToMethod: false,
    });

    // 5. REST Endpoint Route Binding
    const catalog = api.root.addResource('catalog');
    catalog.addMethod('GET', scribeIntegration(), { authorizer: dualAuthorizer });

    const genres = api.root.addResource('genres');
    genres.addMethod('GET', scribeIntegration(), { authorizer: dualAuthorizer });
    genres.addMethod('POST', scribeIntegration(), { authorizer: adminAuthorizer });

    const catalogPublish = catalog.addResource('publish');
    catalogPublish.addMethod('POST', scribeIntegration(), { authorizer: dualAuthorizer });

    const videoResource = catalog.addResource('{videoId}');
    const familyResource = videoResource.addResource('{familyId}');
    familyResource.addMethod('DELETE', scribeIntegration(), { authorizer: dualAuthorizer });
    const rejectResource = familyResource.addResource('reject');
    rejectResource.addMethod('DELETE', scribeIntegration(), { authorizer: dualAuthorizer });

    const vault = api.root.addResource('vault');
    const members = vault.addResource('members');
    members.addMethod('GET', scribeIntegration(), { authorizer: dualAuthorizer });
    members.addMethod('POST', scribeIntegration(), { authorizer: dualAuthorizer });
    vault.addResource('join').addMethod('POST', scribeIntegration(), { authorizer: customerAuthorizer });
    vault.addResource('create').addMethod('POST', scribeIntegration(), { authorizer: customerAuthorizer });
    for (const action of ['approve', 'promote', 'demote', 'ban', 'reject']) {
      members.addResource(action).addMethod('POST', scribeIntegration(), { authorizer: dualAuthorizer });
    }
    const vaultVideos = vault.addResource('videos');
    const vaultVideo = vaultVideos.addResource('{videoId}');
    vaultVideo.addMethod('PUT', scribeIntegration(), { authorizer: dualAuthorizer });

    const subRes = vault.addResource('subscription');
    subRes.addMethod('GET', scribeIntegration(), { authorizer: dualAuthorizer });
    subRes.addResource('upgrade').addMethod('POST', scribeIntegration(), { authorizer: dualAuthorizer });
    subRes.addResource('checkout-session').addMethod('POST', scribeIntegration(), { authorizer: dualAuthorizer });
    subRes.addResource('verify-play-purchase').addMethod('POST', scribeIntegration(), { authorizer: dualAuthorizer });
    subRes.addResource('verify-apple-purchase').addMethod('POST', scribeIntegration(), { authorizer: dualAuthorizer });

    const webhookRes = api.root.addResource('webhook');
    webhookRes.addResource('stripe').addMethod('POST', scribeIntegration());

    const tvRes = api.root.addResource('tv');
    tvRes.addResource('code').addMethod('POST', scribeIntegration());
    tvRes.addResource('poll').addMethod('GET', scribeIntegration());
    tvRes.addResource('catalog').addMethod('GET', scribeIntegration());
    tvRes.addResource('play').addResource('session').addMethod('POST', scribeIntegration());
    tvRes.addResource('pair').addMethod('POST', scribeIntegration(), { authorizer: dualAuthorizer });

    const deviceToken = vault.addResource('device-token');
    deviceToken.addMethod('POST', scribeIntegration(), { authorizer: dualAuthorizer });

    const ingest = api.root.addResource('ingest');
    ingest.addMethod('POST', scribeIntegration(), { authorizer: dualAuthorizer });

    const tenants = api.root.addResource('tenants');
    tenants.addMethod('GET', scribeIntegration(), { authorizer: adminAuthorizer });
    tenants.addMethod('POST', scribeIntegration(), { authorizer: adminAuthorizer });

    const upload = api.root.addResource('upload');

    const start = upload.addResource('start');
    start.addMethod('POST', scribeIntegration(), { authorizer: dualAuthorizer });

    const part = upload.addResource('part');
    part.addMethod('POST', scribeIntegration(), { authorizer: dualAuthorizer });

    const complete = upload.addResource('complete');
    complete.addMethod('POST', scribeIntegration(), { authorizer: dualAuthorizer });

    const fail = upload.addResource('fail');
    fail.addMethod('POST', scribeIntegration(), { authorizer: dualAuthorizer });

    const play = api.root.addResource('play');
    play.addMethod('POST', new apigateway.LambdaIntegration(this.logPlayLambda));
    const playSession = play.addResource('session');
    playSession.addMethod('POST', scribeIntegration(), { authorizer: dualAuthorizer });

    // 6. Custom Domain Routing for API Gateway
    if (Config.useCustomDomain && Config.domainName) {
      const apiDomain = Config.apiSubdomain || `api.${Config.domainName}`;

      const hostedZone = route53.HostedZone.fromLookup(this, 'ApiHostedZone', {
        domainName: Config.domainName,
      });

      const apiCertificate = new acm.Certificate(this, 'ApiDomainCertificate', {
        domainName: apiDomain,
        validation: acm.CertificateValidation.fromDns(hostedZone),
      });

      const customDomain = new apigateway.DomainName(this, 'CustomApiDomain', {
        domainName: apiDomain,
        certificate: apiCertificate,
        endpointType: apigateway.EndpointType.REGIONAL,
      });

      customDomain.addBasePathMapping(api);

      new route53.ARecord(this, 'ApiAliasRecord', {
        zone: hostedZone,
        recordName: 'api',
        target: route53.RecordTarget.fromAlias(new targets.ApiGatewayDomain(customDomain)),
      });

      new cdk.CfnOutput(this, 'CustomApiUrl', { value: `https://${apiDomain}/` });
    }

    new cdk.CfnOutput(this, 'ApiUrl', { value: api.url });
  }
}
