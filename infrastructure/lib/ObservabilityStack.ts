/**
 * ============================================================================
 * CloudWatch Observability & Telemetry Infrastructure Stack
 * ============================================================================
 * Architecture Pattern: Unified CloudWatch Observability, Alarms & Business KPIs.
 *
 * Enterprise Decision Rationale:
 * Centralizes operational telemetry, log insights queries, pipeline error alarms,
 * and automated Business & Financial KPI reporting (scheduled 15-minute reporter Lambda)
 * into CloudWatch dashboards.
 */

import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as events from 'aws-cdk-lib/aws-events';
import * as eventsTargets from 'aws-cdk-lib/aws-events-targets';
import * as path from 'path';

interface ObservabilityStackProps extends cdk.StackProps {
  logGroup: logs.ILogGroup;
  table: dynamodb.ITable;
  mediaBucket: s3.IBucket;
}

export class ObservabilityStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: ObservabilityStackProps) {
    super(scope, id, props);

    // 1. Operational Dashboard: StreamingService-Modular-Overview
    const dashboard = new cloudwatch.Dashboard(this, 'StreamingServiceDashboard', {
      dashboardName: 'StreamingService-Modular-Overview',
    });

    // Widget 1: Catalog Requests
    dashboard.addWidgets(new cloudwatch.GraphWidget({
      title: 'Catalog Requests',
      left: [new cloudwatch.Metric({
        namespace: 'StreamingService',
        metricName: 'CatalogRequestCount',
        dimensionsMap: { Service: 'CatalogService' },
        statistic: 'Sum',
        period: cdk.Duration.minutes(1),
      })],
      width: 12
    }));

    // Widget 2: Video Playback Telemetry Activity
    dashboard.addWidgets(new cloudwatch.GraphWidget({
      title: 'Video Playback Activity',
      left: [new cloudwatch.Metric({
        namespace: 'StreamingService',
        metricName: 'VideoPlayCount',
        statistic: 'Sum',
        period: cdk.Duration.minutes(1),
      })],
      width: 12
    }));

    // Widget 3: Top 10 Most Played Videos (CloudWatch Log Insights Query)
    dashboard.addWidgets(new cloudwatch.LogQueryWidget({
      title: 'Top 10 Most Played Videos',
      logGroupNames: [props.logGroup.logGroupName],
      queryString: `
        fields @timestamp, VideoPlayCount, Title
        | filter ispresent(VideoPlayCount)
        | stats sum(VideoPlayCount) as Plays by Title
        | sort Plays desc
        | limit 10
      `,
      width: 24,
      height: 6
    }));

    // Widget 4: API Gateway Error Tracking
    dashboard.addWidgets(new cloudwatch.GraphWidget({
      title: 'API Errors',
      left: [new cloudwatch.Metric({
        namespace: 'StreamingService',
        metricName: 'ApiErrorCount',
        statistic: 'Sum',
        period: cdk.Duration.minutes(1),
        color: '#d62728'
      })],
      width: 12
    }));

    // Widget 5: Fatal Pipeline Failures Metric & CloudWatch Alarm
    const fatalMetric = new cloudwatch.Metric({
      namespace: 'StreamingService',
      metricName: 'FatalTranscodeFailure',
      statistic: 'Sum',
      period: cdk.Duration.minutes(5),
      color: '#000000'
    });

    dashboard.addWidgets(new cloudwatch.GraphWidget({
      title: 'Fatal Transcode Failures',
      left: [fatalMetric],
      width: 12
    }));

    // CloudWatch Alarm for Fatal Transcode Failures
    new cloudwatch.Alarm(this, 'FatalTranscodeAlarm', {
      metric: fatalMetric,
      threshold: 1,
      evaluationPeriods: 1,
      alarmDescription: 'A video has failed transcoding 3 times and is marked as FATAL.',
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING
    });

    // Widget 6: Library Health State Overview
    dashboard.addWidgets(new cloudwatch.GraphWidget({
      title: 'Library Transcoding Status',
      left: [
        new cloudwatch.Metric({ namespace: 'StreamingService', metricName: 'VideoCountByStatus', dimensionsMap: { Status: 'TOTAL' }, label: 'Total Library' }),
        new cloudwatch.Metric({ namespace: 'StreamingService', metricName: 'VideoCountByStatus', dimensionsMap: { Status: 'COMPLETED' }, label: 'HLS Ready' }),
        new cloudwatch.Metric({ namespace: 'StreamingService', metricName: 'VideoCountByStatus', dimensionsMap: { Status: 'TRANSCODING' }, label: 'In Progress' }),
        new cloudwatch.Metric({ namespace: 'StreamingService', metricName: 'VideoCountByStatus', dimensionsMap: { Status: 'FAILED' }, label: 'Failed' }),
        new cloudwatch.Metric({ namespace: 'StreamingService', metricName: 'VideoCountByStatus', dimensionsMap: { Status: 'FATAL' }, label: 'Fatal (Alert!)' }),
      ],
      width: 24,
      height: 6
    }));

    // 2. Business & Financial KPI Reporter Scheduled Lambda & CloudWatch Dashboard
    const kpiReporterLambda = new lambda.Function(this, 'KpiReporterLambda', {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: 'kpiReporter.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '../lambda')),
      timeout: cdk.Duration.minutes(2),
      environment: {
        TABLE_NAME: props.table.tableName,
        SOURCE_BUCKET_NAME: props.mediaBucket.bucketName,
      },
    });

    props.table.grantReadData(kpiReporterLambda);
    props.mediaBucket.grantRead(kpiReporterLambda);
    kpiReporterLambda.addToRolePolicy(new iam.PolicyStatement({
      actions: ['cloudwatch:PutMetricData'],
      resources: ['*'],
    }));

    // Schedule 15-minute EventBridge rule
    const kpiScheduleRule = new events.Rule(this, 'KpiScheduleRule', {
      schedule: events.Schedule.rate(cdk.Duration.minutes(15)),
      description: 'Triggers Business KPI Reporter Lambda every 15 minutes to publish metrics to CloudWatch',
    });

    kpiScheduleRule.addTarget(new eventsTargets.LambdaFunction(kpiReporterLambda));

    // CloudWatch Business & Financial KPI Dashboard: Alexandria-Business-KPIs
    const kpiDashboard = new cloudwatch.Dashboard(this, 'BusinessKpiDashboard', {
      dashboardName: 'Alexandria-Business-KPIs',
    });

    const metricVaults = new cloudwatch.Metric({
      namespace: 'Alexandria/BusinessKPIs',
      metricName: 'TotalVaultsCreated',
      statistic: 'Maximum',
      period: cdk.Duration.minutes(15),
    });

    const metricPaidVaults = new cloudwatch.Metric({
      namespace: 'Alexandria/BusinessKPIs',
      metricName: 'TotalPaidVaultsCreated',
      statistic: 'Maximum',
      period: cdk.Duration.minutes(15),
    });

    const metricPaidPercent = new cloudwatch.Metric({
      namespace: 'Alexandria/BusinessKPIs',
      metricName: 'PercentagePaidVaults',
      statistic: 'Maximum',
      period: cdk.Duration.minutes(15),
    });

    const metricEmails = new cloudwatch.Metric({
      namespace: 'Alexandria/BusinessKPIs',
      metricName: 'TotalRegisteredEmails',
      statistic: 'Maximum',
      period: cdk.Duration.minutes(15),
    });

    const metricStorageGB = new cloudwatch.Metric({
      namespace: 'Alexandria/BusinessKPIs',
      metricName: 'TotalS3StorageGB',
      statistic: 'Maximum',
      period: cdk.Duration.minutes(15),
    });

    const metricAvgStorageGB = new cloudwatch.Metric({
      namespace: 'Alexandria/BusinessKPIs',
      metricName: 'AverageS3StoragePerVaultGB',
      statistic: 'Maximum',
      period: cdk.Duration.hours(1),
    });

    const metricRevenue = new cloudwatch.Metric({
      namespace: 'Alexandria/BusinessKPIs',
      metricName: 'ProjectedMonthlyRevenueUSD',
      statistic: 'Maximum',
      period: cdk.Duration.minutes(15),
    });

    const metricAwsCost = new cloudwatch.Metric({
      namespace: 'Alexandria/BusinessKPIs',
      metricName: 'ProjectedMonthlyAwsCostUSD',
      statistic: 'Maximum',
      period: cdk.Duration.minutes(15),
    });

    const metricGrossProfit = new cloudwatch.Metric({
      namespace: 'Alexandria/BusinessKPIs',
      metricName: 'ProjectedMonthlyGrossProfitUSD',
      statistic: 'Maximum',
      period: cdk.Duration.minutes(15),
    });

    kpiDashboard.addWidgets(
      new cloudwatch.SingleValueWidget({
        title: 'Total Vaults Created',
        metrics: [metricVaults],
        width: 6,
      }),
      new cloudwatch.SingleValueWidget({
        title: 'Total Paid Vaults (Family Base+)',
        metrics: [metricPaidVaults],
        width: 6,
      }),
      new cloudwatch.SingleValueWidget({
        title: 'Paid Vault Conversion (%)',
        metrics: [metricPaidPercent],
        width: 6,
      }),
      new cloudwatch.SingleValueWidget({
        title: 'Total Registered Emails',
        metrics: [metricEmails],
        width: 6,
      }),
      new cloudwatch.SingleValueWidget({
        title: 'Total S3 Storage (GB)',
        metrics: [metricStorageGB],
        width: 6,
      }),
      new cloudwatch.SingleValueWidget({
        title: 'Average Storage Per Vault (GB)',
        metrics: [metricAvgStorageGB],
        width: 6,
      }),
      new cloudwatch.GraphWidget({
        title: 'Projected Monthly Revenue ($ USD)',
        left: [metricRevenue],
        width: 8,
      }),
      new cloudwatch.GraphWidget({
        title: 'Projected Monthly AWS Cost ($ USD)',
        left: [metricAwsCost],
        width: 8,
      }),
      new cloudwatch.GraphWidget({
        title: 'Projected Monthly Net Gross Profit ($ USD)',
        left: [metricGrossProfit],
        width: 8,
      })
    );
  }
}
