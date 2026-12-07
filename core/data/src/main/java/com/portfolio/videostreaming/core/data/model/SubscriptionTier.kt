package com.portfolio.videostreaming.core.data.model

/**
 * Single Source of Truth for Android Client Subscription Tiers
 */
data class SubscriptionTierInfo(
    val tierKey: String,
    val name: String,
    val storage: String,
    val price: String,
    val memberCap: String,
    val label: String
)

object SubscriptionConfig {
    val TIER_OPTIONS = listOf(
        SubscriptionTierInfo(
            tierKey = "FREE_STARTER",
            name = "Free Starter",
            storage = "2 GB",
            price = "$0/mo",
            memberCap = "4 Members",
            label = "Free Starter ($0/mo - 2GB, 4 members)"
        ),
        SubscriptionTierInfo(
            tierKey = "FAMILY_BASE",
            name = "Family Base",
            storage = "200 GB",
            price = "$8.99/mo",
            memberCap = "20 Members",
            label = "Family Base ($8.99/mo - 200GB, 20 members)"
        ),
        SubscriptionTierInfo(
            tierKey = "COLLECTOR_VAULT",
            name = "Collector Vault",
            storage = "500 GB",
            price = "$14.99/mo",
            memberCap = "100 Members",
            label = "Collector Vault ($14.99/mo - 500GB, 100 members)"
        ),
        SubscriptionTierInfo(
            tierKey = "LEGACY_ARCHIVE",
            name = "Legacy Archive",
            storage = "1.0 TB",
            price = "$24.99/mo",
            memberCap = "Unlimited",
            label = "Legacy Archive ($24.99/mo - 1.0TB, Unlimited)"
        ),
        SubscriptionTierInfo(
            tierKey = "ARCHIVAL_VAULT",
            name = "Archival Vault",
            storage = "2.5 TB",
            price = "$49.99/mo",
            memberCap = "Unlimited",
            label = "Archival Vault ($49.99/mo - 2.5TB, Unlimited)"
        ),
        SubscriptionTierInfo(
            tierKey = "MUSEUM_ESTATE",
            name = "Museum / Estate",
            storage = "5.0 TB",
            price = "$89.99/mo",
            memberCap = "Unlimited",
            label = "Museum / Estate ($89.99/mo - 5.0TB, Unlimited)"
        )
    )
}
