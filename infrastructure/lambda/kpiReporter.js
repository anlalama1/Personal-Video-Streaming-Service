/**
 * ============================================================================
 * Business KPI & FinOps Financial Reporter Scheduled Lambda
 * ============================================================================
 * Architecture Pattern: EventBridge Scheduled Cron / FinOps CloudWatch Metrics.
 *
 * Executes every 15 minutes to:
 * 1. Scan DynamoDB Single-Table to count Total Vaults, Paid Vaults, Registered Emails, and Tiers.
 * 2. Calculate Projected Monthly Revenue (USD) and Paid Conversion Percentage (%).
 * 3. Scan S3 storage bucket to aggregate total media storage in Gigabytes (GB).
 * 4. Calculate Projected Monthly AWS Infrastructure Costs (USD) & Net Gross Profit (USD).
 * 5. Dispatch 9 custom metrics to CloudWatch namespace 'Alexandria/BusinessKPIs'.
 */

const { CloudWatchClient, PutMetricDataCommand } = require("@aws-sdk/client-cloudwatch");
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, ScanCommand } = require("@aws-sdk/lib-dynamodb");
const { S3Client, ListObjectsV2Command } = require("@aws-sdk/client-s3");
const { SUBSCRIPTION_TIERS, getTierConfig } = require("./subscriptionConfig");

const cw = new CloudWatchClient({});
const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const s3 = new S3Client({});

const TABLE_NAME = process.env.TABLE_NAME;
const BUCKET_NAME = process.env.SOURCE_BUCKET_NAME;

exports.handler = async (event) => {
    console.log("[kpiReporter] Starting 15-minute Business & Financial KPI reporting cycle...", JSON.stringify(event));

    try {
        // 1. Scan DynamoDB Single-Table to count Family Vault Partitions, User Emails, and Subscription Tiers
        let totalVaults = 0;
        let totalPaidVaults = 0;
        let totalEmails = 0;
        let projectedMonthlyRevenueUSD = 0;
        const uniqueVaults = new Set();
        const uniqueEmails = new Set();
        const vaultTierMap = new Map(); // familyId -> subscriptionTier

        let lastEvaluatedKey = undefined;
        do {
            const scanOutput = await ddb.send(new ScanCommand({
                TableName: TABLE_NAME,
                ExclusiveStartKey: lastEvaluatedKey,
                ProjectionExpression: "PK, SK, familyId, email, userEmail, subscriptionTier"
            }));

            if (scanOutput.Items) {
                for (const item of scanOutput.Items) {
                    // Extract family vault partition
                    let fid = item.familyId;
                    if (!fid && item.PK && item.PK.startsWith("TENANT#")) {
                        fid = item.PK.replace("TENANT#", "");
                    } else if (!fid && item.PK && item.PK.startsWith("VAULT#")) {
                        fid = item.PK.replace("VAULT#", "");
                    }

                    if (fid) {
                        uniqueVaults.add(fid);
                        if (item.SK === "SUBSCRIPTION" && item.subscriptionTier) {
                            vaultTierMap.set(fid, item.subscriptionTier);
                        }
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

        // Calculate total monthly revenue and paid vault count
        for (const fid of uniqueVaults) {
            const tierId = vaultTierMap.get(fid) || "FREE_STARTER";
            const tierConfig = getTierConfig(tierId);
            projectedMonthlyRevenueUSD += (tierConfig.monthlyPriceUSD || 0);
            if (tierId !== "FREE_STARTER") {
                totalPaidVaults += 1;
            }
        }
        projectedMonthlyRevenueUSD = Number(projectedMonthlyRevenueUSD.toFixed(2));
        const percentagePaidVaults = totalVaults > 0 ? Number(((totalPaidVaults / totalVaults) * 100).toFixed(2)) : 0;

        console.log(`[kpiReporter] DynamoDB Aggregation complete: ${totalVaults} total vaults, ${totalPaidVaults} paid vaults (${percentagePaidVaults}%), ${totalEmails} unique emails, $${projectedMonthlyRevenueUSD} projected monthly revenue.`);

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

        // 3. Calculate FinOps Cost Model & Net Gross Profit
        // S3 Standard Storage ($0.023/GB) + CloudFront & Compute ($0.095/vault)
        const projectedMonthlyAwsCostUSD = Number((totalS3StorageGB * 0.023 + totalVaults * 0.095).toFixed(2));
        const projectedMonthlyGrossProfitUSD = Number((projectedMonthlyRevenueUSD - projectedMonthlyAwsCostUSD).toFixed(2));

        console.log(`[kpiReporter] FinOps Calc complete: Revenue: $${projectedMonthlyRevenueUSD}, AWS Cost: $${projectedMonthlyAwsCostUSD}, Net Profit: $${projectedMonthlyGrossProfitUSD}`);

        // 4. Dispatch Custom Metrics to CloudWatch Namespace 'Alexandria/BusinessKPIs'
        const timestamp = new Date();
        const metricData = [
            {
                MetricName: "TotalVaultsCreated",
                Value: totalVaults,
                Unit: "Count",
                Timestamp: timestamp
            },
            {
                MetricName: "TotalPaidVaultsCreated",
                Value: totalPaidVaults,
                Unit: "Count",
                Timestamp: timestamp
            },
            {
                MetricName: "PercentagePaidVaults",
                Value: percentagePaidVaults,
                Unit: "Percent",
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
            },
            {
                MetricName: "ProjectedMonthlyRevenueUSD",
                Value: projectedMonthlyRevenueUSD,
                Unit: "None",
                Timestamp: timestamp
            },
            {
                MetricName: "ProjectedMonthlyAwsCostUSD",
                Value: projectedMonthlyAwsCostUSD,
                Unit: "None",
                Timestamp: timestamp
            },
            {
                MetricName: "ProjectedMonthlyGrossProfitUSD",
                Value: projectedMonthlyGrossProfitUSD,
                Unit: "None",
                Timestamp: timestamp
            }
        ];

        await cw.send(new PutMetricDataCommand({
            Namespace: "Alexandria/BusinessKPIs",
            MetricData: metricData
        }));

        console.log("[kpiReporter] Successfully published 9 Business & Financial KPIs to CloudWatch 'Alexandria/BusinessKPIs'.");

        return {
            statusCode: 200,
            body: JSON.stringify({
                status: "SUCCESS",
                metrics: {
                    totalVaults,
                    totalPaidVaults,
                    percentagePaidVaults,
                    totalEmails,
                    totalS3StorageGB,
                    avgS3StoragePerVaultGB,
                    projectedMonthlyRevenueUSD,
                    projectedMonthlyAwsCostUSD,
                    projectedMonthlyGrossProfitUSD
                }
            })
        };

    } catch (error) {
        console.error("[kpiReporter] Error executing Business KPI reporting cycle:", error);
        throw error;
    }
};
