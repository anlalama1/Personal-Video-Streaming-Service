/**
 * ============================================================================
 * Centralized Multi-Tenant Subscription Tier Registry & Resource Limits
 * ============================================================================
 * Single Source of Truth for all subscription tier quotas, storage limits,
 * video clip duration caps, weekly AI token bucket allocations, and member limits.
 */

const BYTES_TO_GIGABYTES = 1024 * 1024 * 1024;
const WEEKLY_RESET_MS = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds
const DEFAULT_FREE_TIER_ID = "FREE_STARTER";

const SUBSCRIPTION_TIERS = {
    FREE_STARTER: {
        tierId: "FREE_STARTER",
        displayName: "Free Starter",
        monthlyPriceUSD: 0.00,
        maxStorageBytes: 2 * BYTES_TO_GIGABYTES, // 2 GB
        maxVideoDurationSec: 300, // 5 minutes
        aiTokensWeekly: 10,
        maxVaultMembers: 4,
    },
    FAMILY_BASE: {
        tierId: "FAMILY_BASE",
        displayName: "Family Base",
        monthlyPriceUSD: 8.99,
        maxStorageBytes: 200 * BYTES_TO_GIGABYTES, // 200 GB
        maxVideoDurationSec: -1, // Unlimited
        aiTokensWeekly: -1, // Unlimited
        maxVaultMembers: 20,
    },
    COLLECTOR_VAULT: {
        tierId: "COLLECTOR_VAULT",
        displayName: "Collector Vault",
        monthlyPriceUSD: 14.99,
        maxStorageBytes: 500 * BYTES_TO_GIGABYTES, // 500 GB
        maxVideoDurationSec: -1,
        aiTokensWeekly: -1,
        maxVaultMembers: 100,
    },
    LEGACY_ARCHIVE: {
        tierId: "LEGACY_ARCHIVE",
        displayName: "Legacy Archive",
        monthlyPriceUSD: 24.99,
        maxStorageBytes: 1000 * BYTES_TO_GIGABYTES, // 1 TB
        maxVideoDurationSec: -1,
        aiTokensWeekly: -1,
        maxVaultMembers: -1, // Unlimited
    },
    ARCHIVAL_VAULT: {
        tierId: "ARCHIVAL_VAULT",
        displayName: "Archival Vault",
        monthlyPriceUSD: 49.99,
        maxStorageBytes: 2500 * BYTES_TO_GIGABYTES, // 2.5 TB
        maxVideoDurationSec: -1,
        aiTokensWeekly: -1,
        maxVaultMembers: -1,
    },
    MUSEUM_ESTATE: {
        tierId: "MUSEUM_ESTATE",
        displayName: "Museum / Estate",
        monthlyPriceUSD: 89.99,
        maxStorageBytes: 5000 * BYTES_TO_GIGABYTES, // 5 TB
        maxVideoDurationSec: -1,
        aiTokensWeekly: -1,
        maxVaultMembers: -1,
    },
};

const getTierConfig = (tierId) => {
    return SUBSCRIPTION_TIERS[tierId] || SUBSCRIPTION_TIERS[DEFAULT_FREE_TIER_ID];
};

module.exports = {
    BYTES_TO_GIGABYTES,
    WEEKLY_RESET_MS,
    DEFAULT_FREE_TIER_ID,
    SUBSCRIPTION_TIERS,
    getTierConfig,
};
