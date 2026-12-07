/**
 * ============================================================================
 * Centralized Multi-Tenant Subscription Tier Registry (Web Client Config)
 * ============================================================================
 * Single Source of Truth for frontend tier pricing, storage limits, and feature lists.
 */

export interface SubscriptionTierItem {
  id: string;
  name: string;
  storage: string;
  price: string;
  popular?: boolean;
  desc: string;
  features: string[];
}

export const TIER_OPTIONS: SubscriptionTierItem[] = [
  {
    id: 'FREE_STARTER',
    name: 'Free Starter',
    storage: '2 GB',
    price: '$0/mo',
    desc: 'Zero-friction onboarding hook for family invites and media previewing.',
    features: [
      '2 GB Vault Storage',
      'Max 5-minute video duration per clip',
      '10 AI metadata executions / week',
      'Up to 4 family vault members',
    ],
  },
  {
    id: 'FAMILY_BASE',
    name: 'Family Base',
    storage: '200 GB',
    price: '$8.99/mo',
    popular: true,
    desc: 'Full vault access, unlimited video length, AI auto-titles, and HLS streaming.',
    features: [
      '200 GB Vault Storage',
      'Unlimited video clip duration',
      'Unlimited AI Auto-Titles & Summaries',
      'Up to 20 family vault members',
    ],
  },
  {
    id: 'COLLECTOR_VAULT',
    name: 'Collector Vault',
    storage: '500 GB',
    price: '$14.99/mo',
    desc: 'Expanded storage for digitized tape collections and multi-camera archives.',
    features: [
      '500 GB Vault Storage',
      'Unlimited video clip duration',
      'Unlimited AI Auto-Titles & Summaries',
      'Up to 100 family vault members',
    ],
  },
  {
    id: 'LEGACY_ARCHIVE',
    name: 'Legacy Archive',
    storage: '1.0 TB',
    price: '$24.99/mo',
    desc: 'Deep archival storage for multi-generational family media libraries.',
    features: [
      '1.0 TB Vault Storage',
      'Unlimited video clip duration',
      'Unlimited AI Auto-Titles & Summaries',
      'Unlimited family vault members',
    ],
  },
  {
    id: 'ARCHIVAL_VAULT',
    name: 'Archival Vault',
    storage: '2.5 TB',
    price: '$49.99/mo',
    desc: 'High-capacity vault for extensive digitized home video collections.',
    features: [
      '2.5 TB Vault Storage',
      'Unlimited video clip duration',
      'Unlimited AI Auto-Titles & Summaries',
      'Unlimited family vault members',
    ],
  },
  {
    id: 'MUSEUM_ESTATE',
    name: 'Museum / Estate',
    storage: '5.0 TB',
    price: '$89.99/mo',
    desc: 'Ultimate estate archive for historic family collections and high-bitrate media.',
    features: [
      '5.0 TB Vault Storage',
      'Unlimited video clip duration',
      'Unlimited AI Auto-Titles & Summaries',
      'Unlimited family vault members',
    ],
  },
];
