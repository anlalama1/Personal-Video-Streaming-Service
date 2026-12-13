import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as pipelines from 'aws-cdk-lib/pipelines';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as codebuild from 'aws-cdk-lib/aws-codebuild';
import * as s3 from 'aws-cdk-lib/aws-s3';
import { StreamingAppStage } from './StreamingAppStage';
import { Config } from '../bin/config';

export class PipelineStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const account = Config.account;
    const region = Config.region;

    const sdkCacheBucket = new s3.Bucket(this, 'AndroidSdkCacheBucket', {
      bucketName: `android-sdk-cache-${account}-${region}`,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
      autoDeleteObjects: false,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      enforceSSL: true,
    });

    const source = pipelines.CodePipelineSource.connection(Config.githubRepo, Config.githubBranch, {
      connectionArn: Config.githubConnectionArn,
      triggerOnPush: true,
    });

    const pipeline = new pipelines.CodePipeline(this, 'StreamingPipeline', {
      pipelineName: `${Config.projectPrefix}-Production-Pipeline`,
      dockerEnabledForSynth: true,
      synth: new pipelines.CodeBuildStep('Synth', {
        input: source,
        buildEnvironment: {
          buildImage: codebuild.LinuxBuildImage.STANDARD_7_0,
          computeType: codebuild.ComputeType.MEDIUM,
        },
        partialBuildSpec: codebuild.BuildSpec.fromObject({
          phases: {
            install: {
              'runtime-versions': {
                nodejs: '22'
              }
            }
          }
        }),
        commands: [
          'node --version',
          'cd infrastructure',
          'npm install',
          'cd lambda && npm install && cd ..',
          'npm run build',
          'npx cdk synth'
        ],
        primaryOutputDirectory: 'infrastructure/cdk.out',
      }),
      codeBuildDefaults: {
        buildEnvironment: {
          buildImage: codebuild.LinuxBuildImage.STANDARD_7_0,
          computeType: codebuild.ComputeType.MEDIUM,
          privileged: true,
        },
        rolePolicy: [
          new iam.PolicyStatement({
            actions: ['ec2:DescribeAvailabilityZones', 'sts:AssumeRole'],
            resources: ['*'],
          }),
        ],
      }
    });

    const androidBuildStep = new pipelines.CodeBuildStep('BuildAndroidApp', {
      input: source,
      env: {
        SDK_CACHE_BUCKET: sdkCacheBucket.bucketName,
      },
      commands: [
        'echo "BUILD LOG: Starting Parallel Android Build..."',
        'export ANDROID_HOME=$(pwd)/.android-sdk-cache',
        'export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin',
        'aws s3 sync s3://$SDK_CACHE_BUCKET .android-sdk-cache || echo "BUILD LOG: S3 Cache empty."',
        'find .android-sdk-cache -type f -name "sdkmanager" -exec chmod +x {} +',
        'find .android-sdk-cache -type f -name "avdmanager" -exec chmod +x {} +',
        '[ -d "$ANDROID_HOME/cmdline-tools/latest" ] && echo "BUILD LOG: SDK tools found." || { ' +
        'echo "BUILD LOG: Tools not in cache. Downloading..."; ' +
        'mkdir -p $ANDROID_HOME/cmdline-tools; ' +
        'wget -q https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip -O /tmp/tools.zip; ' +
        'unzip -q /tmp/tools.zip -d $ANDROID_HOME/cmdline-tools; ' +
        'mv $ANDROID_HOME/cmdline-tools/cmdline-tools $ANDROID_HOME/cmdline-tools/latest; }',
        'yes | sdkmanager --sdk_root=$ANDROID_HOME --licenses',
        'sdkmanager --sdk_root=$ANDROID_HOME "platform-tools" "platforms;android-37.1" "build-tools;35.0.0"',
        'aws s3 sync .android-sdk-cache s3://$SDK_CACHE_BUCKET --delete',
        'echo "sdk.dir=$ANDROID_HOME" > local.properties',
        'chmod +x ./gradlew',
        './gradlew :app:assembleDebug :app-tv:assembleDebug --no-daemon',
        'mkdir -p artifacts',
        'cp app/build/outputs/apk/debug/app-debug.apk artifacts/latest-beta.apk',
        'cp app-tv/build/outputs/apk/debug/app-tv-debug.apk artifacts/latest-tv-beta.apk'
      ],
      rolePolicyStatements: [
        new iam.PolicyStatement({
          actions: ['s3:Get*', 's3:List*', 's3:Put*', 's3:Delete*'],
          resources: [sdkCacheBucket.bucketArn, sdkCacheBucket.arnForObjects('*')],
        }),
      ],
      primaryOutputDirectory: 'artifacts'
    });

    const prodStage = new StreamingAppStage(this, 'Prod', {
      env: { account, region }
    });

    pipeline.addStage(prodStage);

    const distroWave = pipeline.addWave('Distribution');

    // 1. Demetrius Partner Portal Distribution (Bound strictly to Admin User Pool)
    distroWave.addPost(new pipelines.CodeBuildStep('DeployDemetriusPortal', {
        input: source,
        envFromCfnOutputs: {
          VITE_API_BASE_URL: prodStage.apiUrl,
          VITE_USER_POOL_ID: prodStage.adminUserPoolId,
          VITE_APP_CLIENT_ID: prodStage.adminWebClientId,
          ADMIN_BUCKET: prodStage.adminPortalBucketName,
          DISTRIBUTION_ID: prodStage.distributionId,
        },
        env: {
          VITE_BEDROCK_MODEL_ID: Config.bedrockModelId,
        },
        commands: [
          'cd app-admin',
          'mkdir -p public',
          'cp ../app/src/main/res/drawable/logo_flat.png ./public/logo_flat.png',
          'npm install',
          'VITE_API_BASE_URL=$VITE_API_BASE_URL VITE_USER_POOL_ID=$VITE_USER_POOL_ID VITE_APP_CLIENT_ID=$VITE_APP_CLIENT_ID VITE_BEDROCK_MODEL_ID=$VITE_BEDROCK_MODEL_ID npm run build',
          'aws s3 sync dist s3://$ADMIN_BUCKET --delete',
          'aws cloudfront create-invalidation --distribution-id $DISTRIBUTION_ID --paths "/admin/*"'
        ],
        rolePolicyStatements: [
          new iam.PolicyStatement({
            actions: ['s3:PutObject', 's3:ListBucket', 's3:DeleteObject'],
            resources: [`arn:aws:s3:::*`],
          }),
          new iam.PolicyStatement({
            actions: ['cloudfront:CreateInvalidation'],
            resources: [`arn:aws:cloudfront::${account}:distribution/*`],
          }),
        ],
      })
    );

    // 2. The Scroll Web Viewer Distribution (Bound strictly to Customer User Pool)
    distroWave.addPost(new pipelines.CodeBuildStep('DeployScrollViewer', {
        input: source,
        envFromCfnOutputs: {
          VITE_API_BASE_URL: prodStage.apiUrl,
          VITE_USER_POOL_ID: prodStage.customerUserPoolId,
          VITE_APP_CLIENT_ID: prodStage.customerWebClientId,
          VITE_COGNITO_DOMAIN: prodStage.customerCognitoDomain,
          VIEWER_BUCKET: prodStage.viewerPortalBucketName,
          DISTRIBUTION_ID: prodStage.distributionId,
        },
        commands: [
          'cd app-viewer',
          'mkdir -p public',
          'cp ../app/src/main/res/drawable/logo_flat.png ./public/logo_flat.png',
          'npm install',
          'VITE_API_BASE_URL=$VITE_API_BASE_URL VITE_USER_POOL_ID=$VITE_USER_POOL_ID VITE_APP_CLIENT_ID=$VITE_APP_CLIENT_ID VITE_COGNITO_DOMAIN=$VITE_COGNITO_DOMAIN npm run build',
          'aws s3 sync dist s3://$VIEWER_BUCKET --delete',
          'aws cloudfront create-invalidation --distribution-id $DISTRIBUTION_ID --paths "/*"'
        ],
        rolePolicyStatements: [
          new iam.PolicyStatement({
            actions: ['s3:PutObject', 's3:ListBucket', 's3:DeleteObject'],
            resources: [`arn:aws:s3:::*`],
          }),
          new iam.PolicyStatement({
            actions: ['cloudfront:CreateInvalidation'],
            resources: [`arn:aws:cloudfront::${account}:distribution/*`],
          }),
        ],
      })
    );

    const terminalWave = pipeline.addWave('AndroidRelease');
    terminalWave.addPost(androidBuildStep);

    terminalWave.addPost(new pipelines.CodeBuildStep('UploadAndroidApk', {
        input: androidBuildStep,
        envFromCfnOutputs: {
          BUCKET_NAME: prodStage.appDistributionBucketName,
          DISTRIBUTION_ID: prodStage.distributionId,
        },
        commands: [
          'aws s3 cp latest-beta.apk s3://$BUCKET_NAME/latest-beta.apk --content-type "application/vnd.android.package-archive" --content-disposition "attachment; filename=\"personal-stream-beta.apk\""',
          'aws s3 cp latest-tv-beta.apk s3://$BUCKET_NAME/latest-tv-beta.apk --content-type "application/vnd.android.package-archive" --content-disposition "attachment; filename=\"alexandria-tv-beta.apk\""',
          'aws cloudfront create-invalidation --distribution-id $DISTRIBUTION_ID --paths "/download/*"'
        ],
        rolePolicyStatements: [
          new iam.PolicyStatement({
            actions: ['s3:PutObject'],
            resources: [`arn:aws:s3:::*`],
          }),
          new iam.PolicyStatement({
            actions: ['cloudfront:CreateInvalidation'],
            resources: [`arn:aws:cloudfront::${account}:distribution/*`],
          }),
        ],
      })
    );
  }
}
