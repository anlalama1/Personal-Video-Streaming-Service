/**
 * ============================================================================
 * Business KPI Reporter Scheduled Lambda
 * ============================================================================
 * Architecture Pattern: EventBridge Scheduled Cron / FinOps CloudWatch Metrics.
 *
 * Executes every 15 minutes to:
 * 1. Scan DynamoDB Single-Table to count Total Vaults Created and Registered User Emails.
 * 2. Scan S3 storage bucket to aggregate total media storage in Gigabytes (GB).
 * 3. Calculate Average S3 Storage per Vault in Gigabytes (GB).
 * 4. Dispatch custom metrics to CloudWatch namespace 'Alexandria/BusinessKPIs'.
 */

const { CloudWatchClient, PutMetricDataCommand } = require("@aws-sdk/client-cloudwatch");
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, ScanCommand } = require("@aws-sdk/lib-dynamodb");
const { S3Client, ListObjectsV2Command } = require("@aws-sdk/client-s3");

const cw = new CloudWatchClient({});
const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const s3 = new S3Client({});

const TABLE_NAME = process.env.TABLE_NAME;
const BUCKET_NAME = process.env.SOURCE_BUCKET_NAME;

exports.handler = async (event) => {
    console.log("[kpiReporter] Starting 15-minute Business KPI reporting cycle...", JSON.stringify(event));

    try {
        // 1. Scan DynamoDB Single-Table to count Family Vault Partitions and User Emails
        let totalVaults = 0;
        let totalEmails = 0;
        const uniqueVaults = new Set();
        const uniqueEmails = new Set();

        let lastEvaluatedKey = undefined;
        do {
            const scanOutput = await ddb.send(new ScanCommand({
                TableName: TABLE_NAME,
                ExclusiveStartKey: lastEvaluatedKey,
                ProjectionExpression: "PK, SK, familyId, email, userEmail"
            }));

            if (scanOutput.Items) {
                for (const item of scanOutput.Items) {
                    // Extract family vault partition
                    if (item.familyId) {
                        uniqueVaults.add(item.familyId);
                    } else if (item.PK && item.PK.startsWith("TENANT#")) {
                        const fid = item.PK.replace("TENANT#", "");
                        uniqueVaults.add(fid);
                    }

                    // Extract user emails
                    const email = item.email || item.userEmail;
                    if (email) {
                        uniqueEmails.add(email.toLowerCase());
                    } else if (item.PK && item.PK.startsWith("USER#")) {
                        uniqueEmails.add(item.PK.replace("USER#", "").toLowerCase());
                    }
                }
            }

            lastEvaluatedKey = scanOutput.LastEvaluatedKey;
        } while (lastEvaluatedKey);

        totalVaults = uniqueVaults.size;
        totalEmails = uniqueEmails.size;

        console.log(`[kpiReporter] DynamoDB Aggregation complete: ${totalVaults} vaults, ${totalEmails} unique emails.`);

        // 2. Scan S3 Bucket to aggregate total media storage in Gigabytes
        let totalBytes = 0;
        let continuationToken = undefined;

        do {
            const listOutput = await s3.send(new ListObjectsV2Command({
                Bucket: BUCKET_NAME,
                ContinuationToken: continuationToken
            }));

            if (listOutput.Contents) {
                for (const obj of listOutput.Contents) {
                    if (obj.Size) {
                        totalBytes += obj.Size;
                    }
                }
            }

            continuationToken = listOutput.IsTruncated ? listOutput.NextContinuationToken : undefined;
        } while (continuationToken);

        const totalS3StorageGB = Number((totalBytes / (1024 * 1024 * 1024)).toFixed(3));
        const avgS3StoragePerVaultGB = totalVaults > 0 ? Number((totalS3StorageGB / totalVaults).toFixed(3)) : 0;

        console.log(`[kpiReporter] S3 Aggregation complete: ${totalBytes} bytes (${totalS3StorageGB} GB). Avg per vault: ${avgS3StoragePerVaultGB} GB.`);

        // 3. Dispatch Custom Metrics to CloudWatch Namespace 'Alexandria/BusinessKPIs'
        const timestamp = new Date();
        const metricData = [
            {
                MetricName: "TotalVaultsCreated",
                Value: totalVaults,
                Unit: "Count",
                Timestamp: timestamp
            },
            {
                MetricName: "TotalRegisteredEmails",
                Value: totalEmails,
                Unit: "Count",
                Timestamp: timestamp
            },
            {
                MetricName: "TotalS3StorageGB",
                Value: totalS3StorageGB,
                Unit: "Gigabytes",
                Timestamp: timestamp
            },
            {
                MetricName: "AverageS3StoragePerVaultGB",
                Value: avgS3StoragePerVaultGB,
                Unit: "Gigabytes",
                Timestamp: timestamp
            }
        ];

        await cw.send(new PutMetricDataCommand({
            Namespace: "Alexandria/BusinessKPIs",
            MetricData: metricData
        }));

        console.log("[kpiReporter] Successfully published Business KPIs to CloudWatch 'Alexandria/BusinessKPIs'.");

        return {
            statusCode: 200,
            body: JSON.stringify({
                status: "SUCCESS",
                metrics: {
                    totalVaults,
                    totalEmails,
                    totalS3StorageGB,
                    avgS3StoragePerVaultGB
                }
            })
        };

    } catch (error) {
        console.error("[kpiReporter] Error executing Business KPI reporting cycle:", error);
        throw error;
    }
};
