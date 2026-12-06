/**
 * ============================================================================
 * Investor Pitch & SaaS Unit Economics Deck Page
 * ============================================================================
 * Enterprise Architecture Strategy: Non-Technical Financial & Vision Overview.
 * Translates Alexandria+'s technical architecture into clear SaaS unit economics,
 * market opportunities, pricing tiers, interactive revenue simulators,
 * native mobile app screenshot gallery, projected use of funds, and direct GitHub
 * repository links for technical due diligence.
 */

import React, { useState } from 'react';
import { DollarSign, ShieldCheck, Sparkles, Film, Database, Cpu, ExternalLink, ArrowRight, Activity, PieChart, Megaphone, Handshake, Users, Target, Calculator, Store, Smartphone, Eye, Layers, Lock, CheckCircle2, X } from 'lucide-react';

const PRICING_TIERS = [
  {
    name: 'Free Starter',
    storage: '2 GB',
    price: 0,
    desc: 'Zero-friction onboarding hook for family invites and media previewing.',
    features: [
      '2 GB Vault Storage',
      'Max 5-minute video duration per clip',
      '10 AI metadata executions / week',
      'Up to 4 family vault members',
    ],
  },
  {
    name: 'Family Base',
    storage: '200 GB',
    price: 8.99,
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
    name: 'Collector Vault',
    storage: '500 GB',
    price: 14.99,
    desc: 'Expanded storage for digitized tape collections and multi-camera archives.',
    features: [
      '500 GB Vault Storage',
      'Unlimited video clip duration',
      'Unlimited AI Auto-Titles & Summaries',
      'Up to 100 family vault members',
    ],
  },
  {
    name: 'Legacy Archive',
    storage: '1.0 TB',
    price: 24.99,
    desc: 'Deep archival storage for multi-generational family media libraries.',
    features: [
      '1.0 TB Vault Storage',
      'Unlimited video clip duration',
      'Unlimited AI Auto-Titles & Summaries',
      'Unlimited family vault members',
    ],
  },
  {
    name: 'Archival Vault',
    storage: '2.5 TB',
    price: 49.99,
    desc: 'High-capacity vault for extensive digitized home video collections.',
    features: [
      '2.5 TB Vault Storage',
      'Unlimited video clip duration',
      'Unlimited AI Auto-Titles & Summaries',
      'Unlimited family vault members',
    ],
  },
  {
    name: 'Museum / Estate',
    storage: '5.0 TB',
    price: 89.99,
    desc: 'Ultimate estate archive for historic family collections and high-bitrate media.',
    features: [
      '5.0 TB Vault Storage',
      'Unlimited video clip duration',
      'Unlimited AI Auto-Titles & Summaries',
      'Unlimited family vault members',
    ],
  },
];

interface ScreenshotItem {
  id: string;
  title: string;
  tag: string;
  desc: string;
  badge: string;
  imageSrc?: string;
  mockUI: React.ReactNode;
}

const MOBILE_SCREENSHOTS: ScreenshotItem[] = [
  {
    id: 'catalog',
    title: 'Cinematic Category Rows',
    tag: 'Multi-Genre HLS Discovery',
    badge: 'Mobile Home Catalog',
    imageSrc: '/screenshots/home.jpg',
    desc: 'Netflix-style horizontal category rows dynamically grouped by Heritage Genres (Recently Added, Holidays & Birthdays, Daily Life).',
    mockUI: (
      <div className="bg-[#0C0A09] text-[#FAF7F5] p-4 rounded-2xl font-sans text-left space-y-3 border border-stone-800">
        <div className="flex justify-between items-center pb-1 border-b border-stone-800">
          <span className="text-amber-500 font-black text-sm tracking-tight">ALEXANDRIA+</span>
          <span className="text-[10px] font-mono text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">Vault: G5HYDK</span>
        </div>
        <div className="space-y-1">
          <span className="text-[10px] font-black uppercase text-amber-500 tracking-wider">| Recently Added</span>
          <div className="bg-stone-900 border border-amber-500/20 rounded-xl p-3 space-y-1">
            <span className="text-xs font-bold block text-amber-100">Nora's 5th Birthday</span>
            <span className="text-[9px] text-amber-500 font-mono">Holidays, Birthdays and Special Occasions · 2026</span>
          </div>
        </div>
        <div className="space-y-1">
          <span className="text-[10px] font-black uppercase text-amber-500 tracking-wider">| Daily Life</span>
          <div className="bg-stone-900 border border-stone-800 rounded-xl p-3 space-y-1">
            <span className="text-xs font-bold block">Olivia Reading Very Hungry Caterpillar</span>
            <span className="text-[9px] text-stone-400 font-mono">Daily Life · 2026</span>
          </div>
        </div>
      </div>
    )
  },
  {
    id: 'picker',
    title: 'Automated Local Media Picker',
    tag: 'Camera Roll Ingestion',
    badge: 'Mobile Media Selector',
    imageSrc: '/screenshots/picker.jpg',
    desc: 'Local media scanner generating 1080p keyframe thumbnails with bulk multi-selection (0 of 190 videos selected).',
    mockUI: (
      <div className="bg-[#0C0A09] text-[#FAF7F5] p-4 rounded-2xl font-sans text-left space-y-3 border border-stone-800">
        <div className="flex justify-between items-center pb-1 border-b border-stone-800">
          <span className="text-sm font-black text-amber-500">Pick Local Memories</span>
          <span className="text-[10px] text-stone-400 font-mono">0 of 190 selected</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[ '0:14', '0:20', '0:40', '0:16', '0:22', '0:10' ].map((dur, i) => (
            <div key={i} className="bg-stone-900 border border-stone-800 rounded-lg p-2 aspect-square flex flex-col justify-between relative overflow-hidden">
              <span className="text-[8px] bg-black/80 px-1 py-0.5 rounded text-amber-400 font-mono self-start">{dur}</span>
              <div className="w-4 h-4 rounded-full border border-stone-600 self-end"></div>
            </div>
          ))}
        </div>
      </div>
    )
  },
  {
    id: 'review',
    title: 'AI Vision Review Queue',
    tag: 'Bedrock LLM Auto-Indexing',
    badge: 'Review Board Intake',
    imageSrc: '/screenshots/review.jpg',
    desc: 'Bedrock multimodal AI extracts titles, synopses, and tags from 3x3 keyframe grids awaiting 1-tap human approval.',
    mockUI: (
      <div className="bg-[#0C0A09] text-[#FAF7F5] p-4 rounded-2xl font-sans text-left space-y-3 border border-stone-800">
        <div className="flex justify-between items-center pb-1 border-b border-stone-800">
          <span className="text-xs font-black text-amber-500 uppercase">Family Review Queue</span>
          <span className="text-[9px] text-amber-500 font-mono bg-amber-500/10 px-1.5 py-0.5 rounded">AI Draft</span>
        </div>
        <div className="bg-stone-900 border border-amber-500/30 rounded-xl p-3 space-y-2">
          <div className="bg-black/50 border border-stone-800 p-2 rounded-lg">
            <span className="text-[9px] text-amber-500 block uppercase font-bold">Memory Title</span>
            <span className="text-xs font-bold text-amber-100">Child Exploring Riverside Rocks and Pebbles</span>
          </div>
          <div className="bg-black/50 border border-stone-800 p-2 rounded-lg">
            <span className="text-[9px] text-amber-500 block uppercase font-bold">Genre</span>
            <span className="text-xs font-medium text-stone-300">Nature and Outdoor Moments</span>
          </div>
        </div>
      </div>
    )
  },
  {
    id: 'admin',
    title: 'Vault Administration',
    tag: 'Multi-Tenant Governance',
    badge: 'Roster & Catalog Admin',
    imageSrc: '/screenshots/admin.jpg',
    desc: 'Roster management, pending membership request approvals, admin promotion, and metadata editing.',
    mockUI: (
      <div className="bg-[#0C0A09] text-[#FAF7F5] p-4 rounded-2xl font-sans text-left space-y-3 border border-stone-800">
        <div className="flex justify-between items-center pb-1 border-b border-stone-800">
          <div>
            <span className="text-[9px] text-amber-500 font-bold block uppercase">Vault Administration</span>
            <span className="text-xs font-bold text-stone-300">Family: G5HYDK</span>
          </div>
          <span className="text-[10px] text-amber-500 font-bold">Refresh</span>
        </div>
        <div className="space-y-2 font-mono text-[11px]">
          <div className="flex justify-between items-center bg-stone-900 p-2 rounded-lg border border-stone-800">
            <div>
              <span className="block font-bold text-stone-200">Olivia Playing Keyboard</span>
              <span className="text-[9px] text-amber-500">Home and Everyday Places · 2026</span>
            </div>
            <span className="text-[9px] bg-stone-800 text-stone-300 px-2 py-1 rounded">Edit</span>
          </div>
        </div>
      </div>
    )
  },
  {
    id: 'privacy',
    title: 'AWS Zero-Training Guarantee',
    tag: 'Enterprise Privacy Guard',
    badge: 'AI Safety Modal',
    imageSrc: '/screenshots/privacy.jpg',
    desc: 'Enterprise security disclosure assuring families that personal media is 100% private and never used to train public AI models.',
    mockUI: (
      <div className="bg-[#0C0A09] text-[#FAF7F5] p-4 rounded-2xl font-sans text-left space-y-3 border border-amber-500/40">
        <div className="space-y-1">
          <span className="text-xs font-black text-amber-500 block uppercase">🔒 AI Privacy &amp; Safety Guarantee</span>
          <p className="text-[10px] text-stone-300 leading-relaxed">
            Amazon Web Services (AWS Bedrock) 100% guarantees that your personal family photos, videos, and thumbnails are NEVER used to train public AI models.
          </p>
        </div>
        <div className="bg-amber-500/10 border border-amber-500/30 p-2 rounded-lg">
          <span className="text-[9px] text-amber-400 font-bold block uppercase">✨ What AI Mode Does</span>
          <span className="text-[9px] text-stone-300">Thumbnail frame is briefly inspected by Claude Vision to draft title, summary, and tags for human review.</span>
        </div>
      </div>
    )
  },
  {
    id: 'profile',
    title: 'Family Member Profile',
    tag: 'Vault Partition & Settings',
    badge: 'Account Details',
    imageSrc: '/screenshots/profile.jpg',
    desc: 'Partition key sharing (G5HYDK), authenticated account email display, and one-tap AI mode toggling.',
    mockUI: (
      <div className="bg-[#0C0A09] text-[#FAF7F5] p-4 rounded-2xl font-sans text-left space-y-3 border border-stone-800">
        <div className="flex items-center gap-3 pb-2 border-b border-stone-800">
          <div className="w-8 h-8 rounded-full bg-amber-500 text-black font-black text-xs flex items-center justify-center">L</div>
          <div>
            <span className="text-xs font-bold block">Family Vault Member</span>
            <span className="text-[9px] text-amber-500 uppercase font-mono">Authenticated User</span>
          </div>
        </div>
        <div className="space-y-1 text-[10px] font-mono">
          <span className="text-stone-400 block uppercase">Family Vault Partition</span>
          <div className="flex justify-between items-center text-amber-500 font-bold bg-stone-900 p-2 rounded-lg border border-stone-800">
            <span>G5HYDK</span>
            <span className="text-[9px] bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30">Copy</span>
          </div>
        </div>
      </div>
    )
  }
];

export const Investors: React.FC = () => {
  // Interactive Financial Simulator State
  const [customerCount, setCustomerCount] = useState<number>(10000);
  const [arpu, setArpu] = useState<number>(12.50);
  const [selectedScreenshot, setSelectedScreenshot] = useState<ScreenshotItem | null>(null);

  // Financial Calculations
  const monthlyRevenue = customerCount * arpu;
  const annualRevenue = monthlyRevenue * 12;
  const estimatedCostPerUser = 2.10; // S3 Glacier/Standard + Bedrock + CloudFront
  const totalMonthlyCost = customerCount * estimatedCostPerUser;
  const monthlyGrossProfit = monthlyRevenue - totalMonthlyCost;
  const grossMarginPercent = monthlyRevenue > 0 ? ((monthlyGrossProfit / monthlyRevenue) * 100).toFixed(1) : '83.2';

  return (
    <div className="min-h-screen bg-heritage-black text-heritage-parchment pt-24 pb-20 px-6 lg:px-16 max-w-7xl mx-auto space-y-16 animate-in fade-in duration-300">

      {/* 1. Header Hero */}
      <div className="text-center space-y-6 max-w-3xl mx-auto pt-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-heritage-gold/10 border border-heritage-gold/30 text-heritage-gold text-xs font-black uppercase tracking-widest">
          <Sparkles size={14} /> Investor Overview &amp; SaaS Economics
        </div>
        <h1 className="text-4xl lg:text-6xl font-black uppercase tracking-tight text-heritage-parchment leading-none">
          Rebuilding The Great Library for <span className="text-transparent bg-clip-text bg-gradient-to-r from-heritage-gold to-heritage-sunset">Family Heritage</span>
        </h1>
        <p className="text-heritage-400 text-base lg:text-lg font-medium leading-relaxed">
          Alexandria+ is an AI-powered, serverless SaaS platform transforming irreplaceable family home videos and media archives into an automated, private, cinematic streaming service.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-mono text-heritage-gold pt-2">
          <span className="bg-heritage-900 border border-heritage-800 px-3 py-1.5 rounded-xl">Market Target: $85B+ Global Digital Archiving</span>
          <span className="bg-heritage-900 border border-heritage-800 px-3 py-1.5 rounded-xl">Architecture: 100% AWS Serverless</span>
          <span className="bg-heritage-900 border border-heritage-800 px-3 py-1.5 rounded-xl">Gross Profit Margin: &gt;82%</span>
        </div>
      </div>

      {/* 2. Executive Problem & Market Solution */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-heritage-900 border border-heritage-gold/20 rounded-3xl p-8 space-y-4 hover:border-heritage-gold/50 transition-colors">
          <div className="w-12 h-12 rounded-2xl bg-heritage-gold/10 text-heritage-gold flex items-center justify-center">
            <Film size={24} />
          </div>
          <h3 className="text-xl font-black text-heritage-parchment uppercase">The Media Crisis</h3>
          <p className="text-xs text-heritage-400 leading-relaxed">
            Billions of physical VHS/Hi8 tapes and DVDs are actively degrading. Meanwhile, modern family camera rolls are fragmented across competing cloud drives with no unified indexing or living memory experience.
          </p>
        </div>

        <div className="bg-heritage-900 border border-heritage-gold/20 rounded-3xl p-8 space-y-4 hover:border-heritage-gold/50 transition-colors">
          <div className="w-12 h-12 rounded-2xl bg-heritage-gold/10 text-heritage-gold flex items-center justify-center">
            <ShieldCheck size={24} />
          </div>
          <h3 className="text-xl font-black text-heritage-parchment uppercase">The Trust Gap</h3>
          <p className="text-xs text-heritage-400 leading-relaxed">
            Families are hesitant to upload personal memories to ad-supported big-tech platforms. Alexandria+ solves this with cryptographically isolated vaults, CloudFront signed cookie protection, and zero data monetization.
          </p>
        </div>

        <div className="bg-heritage-900 border border-heritage-gold/20 rounded-3xl p-8 space-y-4 hover:border-heritage-gold/50 transition-colors">
          <div className="w-12 h-12 rounded-2xl bg-heritage-gold/10 text-heritage-gold flex items-center justify-center">
            <Cpu size={24} />
          </div>
          <h3 className="text-xl font-black text-heritage-parchment uppercase">AI Ingestion Engine</h3>
          <p className="text-xs text-heritage-400 leading-relaxed">
            Multimodal Bedrock AI vision models automatically inspect 3x3 video timeline keyframes to extract titles, synopses, and tags, transforming raw uploads into a polished Netflix-style catalog with zero human friction.
          </p>
        </div>
      </div>

      {/* 2b. B2B Digitization Store Partner Channel & Point-of-Sale Upsell */}
      <div className="bg-heritage-900 border border-heritage-gold/30 rounded-3xl p-8 lg:p-12 space-y-8 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <span className="text-xs font-black uppercase tracking-widest text-heritage-gold flex items-center gap-2">
              <Store size={16} /> Decentralized Customer Acquisition ($0 CAC Channel)
            </span>
            <h2 className="text-2xl lg:text-3xl font-black uppercase text-heritage-parchment">
              B2B Digitization Store Channel &amp; Point-of-Sale Upsell
            </h2>
            <p className="text-xs text-heritage-400 leading-relaxed">
              In addition to Direct-to-Consumer (D2C) marketing, Alexandria+ partners with retail photo/video digitization stores (e.g. Walgreens, CVS, iMemories, local heritage conversion labs). Local stores act as a warm, trusted field sales force, onboarding high-intent family customers at checkout.
            </p>
          </div>
          <div className="bg-heritage-black border border-heritage-gold/40 px-6 py-4 rounded-2xl text-center shrink-0">
            <span className="text-[10px] font-black uppercase tracking-widest text-heritage-gold block">Partner Labor Revenue Share</span>
            <span className="text-3xl font-black text-heritage-parchment">70% / 30% <span className="text-xs font-normal text-heritage-400">Split</span></span>
          </div>
        </div>

        {/* Workflow Comparison Box */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-heritage-black/60 p-6 lg:p-8 rounded-2xl border border-heritage-800">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-heritage-800 pb-3">
              <h3 className="text-sm font-black text-heritage-parchment uppercase">Standard Physical Conversion</h3>
              <span className="text-[10px] bg-heritage-800 text-heritage-400 px-2 py-0.5 rounded font-mono uppercase">Commodity $30 Service</span>
            </div>
            <p className="text-xs text-heritage-400 leading-relaxed">
              Customer drops off old VHS/Hi8 tape ➔ Store charges <strong>$30/tape</strong> ➔ Hands customer a raw MP4 file on an un-indexed USB drive that sits in a drawer.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-heritage-800 pb-3">
              <h3 className="text-sm font-black text-heritage-gold uppercase">Alexandria+ Vault Setup Package</h3>
              <span className="text-[10px] bg-heritage-gold/10 text-heritage-gold border border-heritage-gold/30 px-2 py-0.5 rounded font-mono uppercase">+$100 Premium Upsell</span>
            </div>
            <p className="text-xs text-heritage-400 leading-relaxed">
              Customer drops off tape ➔ Store offers <strong>+$100 Family Vault Onboarding</strong> ➔ Store uploads file via Demetrius Portal (`app-admin`) and issues vault onboarding keys.
            </p>
          </div>
        </div>

        {/* 70/30 Revenue Split Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-heritage-black p-6 rounded-2xl border border-heritage-800 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-black text-heritage-parchment uppercase">Digitization Partner Keeps 70% ($70)</span>
              <span className="text-xl font-black text-green-400">$70.00</span>
            </div>
            <p className="text-xs text-heritage-400 leading-relaxed">
              High-margin labor revenue for scanning, handling, and uploading media using the Demetrius Partner Portal (`app-admin`). Motivates store staff to push Alexandria+ at checkout.
            </p>
          </div>

          <div className="bg-heritage-black p-6 rounded-2xl border border-heritage-800 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-black text-heritage-gold uppercase">Alexandria+ Receives 30% ($30) + LTV</span>
              <span className="text-xl font-black text-heritage-gold">$30.00 + $107.88/yr LTV</span>
            </div>
            <p className="text-xs text-heritage-400 leading-relaxed">
              Alexandria+ receives $30 instant setup revenue <strong>PLUS acquires a long-term recurring SaaS subscriber ($8.99–$49.99/mo) at $0 CAC</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* 2c. Live Native Android Application Showcase */}
      <div className="space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs font-black uppercase tracking-widest text-heritage-gold flex items-center justify-center gap-2">
            <Smartphone size={16} /> Live Native Product Showcase
          </span>
          <h2 className="text-2xl lg:text-3xl font-black uppercase text-heritage-parchment">
            Native Android Application &amp; Feature Gallery
          </h2>
          <p className="text-xs text-heritage-400">
            Explore live, production screenshots of our native Android application showcasing camera roll ingestion, Bedrock AI auto-indexing, and multi-tenant vault governance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MOBILE_SCREENSHOTS.map((shot) => (
            <div
              key={shot.id}
              onClick={() => setSelectedScreenshot(shot)}
              className="bg-heritage-900 border border-heritage-800 hover:border-heritage-gold/50 rounded-3xl p-6 space-y-4 cursor-pointer group transition-all shadow-xl hover:-translate-y-1"
            >
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black uppercase tracking-widest text-heritage-gold bg-heritage-gold/10 px-2.5 py-1 rounded-full border border-heritage-gold/20">
                  {shot.badge}
                </span>
                <span className="text-heritage-400 group-hover:text-heritage-gold transition-colors flex items-center gap-1 text-xs font-bold">
                  <Eye size={14} /> Preview
                </span>
              </div>

              {/* Real Mobile Screenshot Image or Mock UI Fallback */}
              <div className="p-1 bg-gradient-to-b from-heritage-gold/20 to-transparent rounded-2xl overflow-hidden min-h-[220px] flex items-center justify-center">
                {shot.imageSrc ? (
                  <img
                    src={shot.imageSrc}
                    alt={shot.title}
                    className="w-full h-auto max-h-[380px] object-cover object-top rounded-xl shadow-lg border border-heritage-gold/30 group-hover:scale-102 transition-transform duration-300"
                    onError={(e) => {
                      // Fallback to inline mock UI if image file is not found in public folder
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                ) : (
                  shot.mockUI
                )}
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-black text-heritage-parchment uppercase group-hover:text-heritage-gold transition-colors">
                  {shot.title}
                </h3>
                <span className="text-[10px] text-heritage-gold font-mono font-bold block">{shot.tag}</span>
                <p className="text-xs text-heritage-400 leading-relaxed pt-1">{shot.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Screenshot High-Definition Lightbox Modal */}
      {selectedScreenshot && (
        <div className="fixed inset-0 z-50 bg-heritage-black/90 backdrop-blur-md flex items-center justify-center p-4 lg:p-8 animate-in fade-in zoom-in-95 duration-200">
          <div className="bg-heritage-900 border border-heritage-gold/40 rounded-3xl p-6 lg:p-8 max-w-lg w-full space-y-6 relative shadow-2xl">
            <button
              onClick={() => setSelectedScreenshot(null)}
              className="absolute top-6 right-6 text-heritage-400 hover:text-heritage-parchment transition-colors p-1"
            >
              <X size={20} />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-heritage-gold bg-heritage-gold/10 px-2.5 py-1 rounded-full border border-heritage-gold/20 inline-block">
                {selectedScreenshot.badge}
              </span>
              <h3 className="text-2xl font-black text-heritage-parchment uppercase pt-2">{selectedScreenshot.title}</h3>
              <p className="text-xs text-heritage-gold font-mono">{selectedScreenshot.tag}</p>
            </div>

            <div className="p-2 bg-heritage-black border border-heritage-gold/30 rounded-2xl shadow-inner max-h-[60vh] overflow-y-auto flex items-center justify-center">
              {selectedScreenshot.imageSrc ? (
                <img
                  src={selectedScreenshot.imageSrc}
                  alt={selectedScreenshot.title}
                  className="w-full h-auto max-h-[500px] object-contain rounded-xl shadow-2xl"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              ) : (
                selectedScreenshot.mockUI
              )}
            </div>

            <p className="text-xs text-heritage-400 leading-relaxed border-t border-heritage-800 pt-4">
              {selectedScreenshot.desc}
            </p>

            <button
              onClick={() => setSelectedScreenshot(null)}
              className="w-full bg-heritage-gold text-heritage-black font-black py-3.5 rounded-xl hover:bg-heritage-gold/90 transition-all text-xs tracking-wider uppercase"
            >
              Close Preview
            </button>
          </div>
        </div>
      )}

      {/* 2d. Try It Yourself & Live Interactive Demos */}
      <div className="bg-gradient-to-r from-heritage-900 to-heritage-black border border-heritage-gold/40 rounded-3xl p-8 lg:p-12 space-y-8 shadow-2xl">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs font-black uppercase tracking-widest text-heritage-gold flex items-center justify-center gap-2">
            <Sparkles size={16} /> Interactive Product Demos
          </span>
          <h2 className="text-2xl lg:text-3xl font-black uppercase text-heritage-parchment">
            Try Alexandria+ Yourself
          </h2>
          <p className="text-xs text-heritage-400 leading-relaxed">
            Experience our production applications firsthand. Test the desktop web viewer in your browser or install the native Android APK onto your mobile device.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-heritage-black p-6 rounded-2xl border border-heritage-800 space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-heritage-gold bg-heritage-gold/10 px-2.5 py-1 rounded-full border border-heritage-gold/20 inline-block">
                Web Application
              </span>
              <h3 className="text-lg font-black text-heritage-parchment uppercase">Desktop Web Viewer</h3>
              <p className="text-xs text-heritage-400 leading-relaxed">
                Experience "The Scroll" desktop streaming engine featuring adaptive HLS video playback, multi-keyword search, and vault administration.
              </p>
            </div>
            <a
              href="https://www.alexandria-plus.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-heritage-gold text-heritage-black font-black px-6 py-3.5 rounded-xl hover:bg-heritage-gold/90 transition-all text-xs uppercase tracking-wider shadow-lg shadow-heritage-gold/10"
            >
              <span>Launch Web Viewer</span>
              <ExternalLink size={14} />
            </a>
          </div>

          <div className="bg-heritage-black p-6 rounded-2xl border border-heritage-800 space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-heritage-sunset bg-heritage-sunset/10 px-2.5 py-1 rounded-full border border-heritage-sunset/20 inline-block">
                Native Android App
              </span>
              <h3 className="text-lg font-black text-heritage-parchment uppercase">Android App Download</h3>
              <p className="text-xs text-heritage-400 leading-relaxed">
                Download the latest Android APK to test camera roll media ingestion, Media3 ExoPlayer playback, and Bedrock AI auto-indexing on mobile.
              </p>
            </div>
            <a
              href="https://alexandria-plus.com/download/latest-beta.apk"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-heritage-sunset text-heritage-black font-black px-6 py-3.5 rounded-xl hover:bg-heritage-sunset/90 transition-all text-xs uppercase tracking-wider shadow-lg shadow-heritage-sunset/10"
            >
              <span>Download Android Beta APK</span>
              <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </div>

      {/* 2e. Competitive Matrix & Market Moat */}
      <div className="bg-heritage-900 border border-heritage-gold/30 rounded-3xl p-8 lg:p-12 space-y-10 shadow-2xl">
        <div className="text-center space-y-2 max-w-3xl mx-auto">
          <span className="text-xs font-black uppercase tracking-widest text-heritage-gold flex items-center justify-center gap-2">
            <Layers size={16} /> Market Positioning &amp; Moat Analysis
          </span>
          <h2 className="text-2xl lg:text-3xl font-black uppercase text-heritage-parchment">
            Alexandria+ vs. Competitors
          </h2>
          <p className="text-xs text-heritage-400 leading-relaxed">
            How Alexandria+ disrupts commodity cloud storage (Google/Apple), ad-supported public platforms (YouTube), and restrictive niche memory apps (FamilyAlbum).
          </p>
        </div>

        {/* Feature Comparison Matrix Table */}
        <div className="overflow-x-auto border border-heritage-800 rounded-2xl bg-heritage-black/80">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-heritage-800 bg-heritage-900/80 text-[11px] font-black uppercase text-heritage-gold font-mono">
                <th className="p-4 min-w-[180px]">Feature Dimension</th>
                <th className="p-4 min-w-[160px] text-heritage-gold bg-heritage-gold/10 border-x border-heritage-gold/30">Alexandria+</th>
                <th className="p-4 min-w-[160px]">FamilyAlbum</th>
                <th className="p-4 min-w-[160px]">Google / Apple Photos</th>
                <th className="p-4 min-w-[160px]">YouTube</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-heritage-800/60 text-heritage-parchment">
              <tr className="hover:bg-heritage-900/40">
                <td className="p-4 font-bold text-heritage-parchment uppercase">Free Video Duration Cap</td>
                <td className="p-4 font-black text-heritage-gold bg-heritage-gold/5 border-x border-heritage-gold/20">5 Minutes</td>
                <td className="p-4 text-red-400 font-medium">2 Minutes <span className="text-[10px] block text-heritage-400">(Ad-Supported)</span></td>
                <td className="p-4 text-heritage-400">Unlimited *(Storage Capped)*</td>
                <td className="p-4 text-heritage-400">Unlimited *(Public Ad App)*</td>
              </tr>
              <tr className="hover:bg-heritage-900/40">
                <td className="p-4 font-bold text-heritage-parchment uppercase">Max Video Length (Paid)</td>
                <td className="p-4 font-black text-heritage-gold bg-heritage-gold/5 border-x border-heritage-gold/20">Unlimited <span className="text-[10px] block text-heritage-gold">(Full Recitals/Events)</span></td>
                <td className="p-4 text-red-400 font-medium">10 Min Cap <span className="text-[10px] block text-heritage-400">($5.99/mo Premium)</span></td>
                <td className="p-4 text-heritage-400">Unlimited</td>
                <td className="p-4 text-heritage-400">Unlimited</td>
              </tr>
              <tr className="hover:bg-heritage-900/40">
                <td className="p-4 font-bold text-heritage-parchment uppercase">TV &amp; Big Screen Streaming</td>
                <td className="p-4 font-black text-heritage-gold bg-heritage-gold/5 border-x border-heritage-gold/20">Included <span className="text-[10px] block text-heritage-gold">(FireTV &amp; Web)</span></td>
                <td className="p-4 text-red-400 font-medium">$10.99/mo <span className="text-[10px] block text-heritage-400">(Premium Pro Required)</span></td>
                <td className="p-4 text-heritage-400">Included *(Chromecast/AirPlay)*</td>
                <td className="p-4 text-heritage-400">Included</td>
              </tr>
              <tr className="hover:bg-heritage-900/40">
                <td className="p-4 font-bold text-heritage-parchment uppercase">AI Vision Auto-Indexing</td>
                <td className="p-4 font-black text-heritage-gold bg-heritage-gold/5 border-x border-heritage-gold/20">Multimodal Bedrock LLM <span className="text-[10px] block text-heritage-gold">(3x3 Keyframe Analysis)</span></td>
                <td className="p-4 text-red-400">None</td>
                <td className="p-4 text-heritage-400">Basic Object / Face Tags</td>
                <td className="p-4 text-red-400">None *(Manual Titles)*</td>
              </tr>
              <tr className="hover:bg-heritage-900/40">
                <td className="p-4 font-bold text-heritage-parchment uppercase">Searchable Memory Synopses</td>
                <td className="p-4 font-black text-heritage-gold bg-heritage-gold/5 border-x border-heritage-gold/20">Automated AI Drafts <span className="text-[10px] block text-heritage-gold">(Titles, Tags, Genres)</span></td>
                <td className="p-4 text-red-400">None</td>
                <td className="p-4 text-red-400">None <span className="text-[10px] block text-heritage-400">(Unorganized File Dump)</span></td>
                <td className="p-4 text-heritage-400">Manual Titles Only</td>
              </tr>
              <tr className="hover:bg-heritage-900/40">
                <td className="p-4 font-bold text-heritage-parchment uppercase">Private Vault Governance</td>
                <td className="p-4 font-black text-heritage-gold bg-heritage-gold/5 border-x border-heritage-gold/20">100% Cryptographic Isolation <span className="text-[10px] block text-heritage-gold">(Admin Approval Roster)</span></td>
                <td className="p-4 text-heritage-400">Shared App Feed</td>
                <td className="p-4 text-red-400">Single User Account <span className="text-[10px] block text-heritage-400">(No Vault Partitioning)</span></td>
                <td className="p-4 text-red-400">Public or Unlisted <span className="text-[10px] block text-heritage-400">(No Vault Governance)</span></td>
              </tr>
              <tr className="hover:bg-heritage-900/40">
                <td className="p-4 font-bold text-heritage-parchment uppercase">Privacy &amp; Safety Model</td>
                <td className="p-4 font-black text-heritage-gold bg-heritage-gold/5 border-x border-heritage-gold/20">AWS Zero-Training <span className="text-[10px] block text-heritage-gold">(100% Private Vaults)</span></td>
                <td className="p-4 text-red-400">Ad &amp; Data Tracking</td>
                <td className="p-4 text-red-400">Ad Profiling &amp; Scanning</td>
                <td className="p-4 text-red-400">Monetized Ad Platform</td>
              </tr>
              <tr className="hover:bg-heritage-900/40">
                <td className="p-4 font-bold text-heritage-parchment uppercase">B2B Digitization Channel ($0 CAC)</td>
                <td className="p-4 font-black text-heritage-gold bg-heritage-gold/5 border-x border-heritage-gold/20">Demetrius Partner Portal <span className="text-[10px] block text-heritage-gold">(70/30 Point-of-Sale Split)</span></td>
                <td className="p-4 text-red-400">None</td>
                <td className="p-4 text-red-400">None</td>
                <td className="p-4 text-red-400">None</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* 4 Strategic Advantage Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="bg-heritage-black p-6 rounded-2xl border border-heritage-800 space-y-2">
            <h3 className="text-sm font-black text-heritage-gold uppercase flex items-center gap-2">
              <Film size={16} /> 1. Built for Long-Form Family Heritage (Not 15-Sec Shorts)
            </h3>
            <p className="text-xs text-heritage-400 leading-relaxed">
              Unlike FamilyAlbum's 2-minute free cap and 10-minute paid limit, Alexandria+ supports full-length recitals, holiday archives, and multi-camera family films with no clip duration limits on paid tiers.
            </p>
          </div>

          <div className="bg-heritage-black p-6 rounded-2xl border border-heritage-800 space-y-2">
            <h3 className="text-sm font-black text-heritage-gold uppercase flex items-center gap-2">
              <Cpu size={16} /> 2. Intelligent Living Memory Catalog vs. Raw File Dump
            </h3>
            <p className="text-xs text-heritage-400 leading-relaxed">
              Google/Apple Photos store media as an un-indexed timeline grid. Alexandria+ uses Bedrock multimodal AI vision to automatically draft titles, synopses, and tags into structured Heritage Genres.
            </p>
          </div>

          <div className="bg-heritage-black p-6 rounded-2xl border border-heritage-800 space-y-2">
            <h3 className="text-sm font-black text-heritage-gold uppercase flex items-center gap-2">
              <ShieldCheck size={16} /> 3. AWS Zero-Training Privacy vs. Big Tech Data Mining
            </h3>
            <p className="text-xs text-heritage-400 leading-relaxed">
              Families refuse to upload personal memories to ad platforms that mine facial data. Alexandria+ guarantees 100% cryptographic isolation and zero model training via AWS Bedrock.
            </p>
          </div>

          <div className="bg-heritage-black p-6 rounded-2xl border border-heritage-800 space-y-2">
            <h3 className="text-sm font-black text-heritage-gold uppercase flex items-center gap-2">
              <Store size={16} /> 4. Local B2B Digitization Channel ($0 CAC Moat)
            </h3>
            <p className="text-xs text-heritage-400 leading-relaxed">
              While competitors rely heavily on paid consumer social ads, Alexandria+ acquires high-intent customers at checkout via local tape digitization shop partnerships.
            </p>
          </div>
        </div>
      </div>

      {/* 3. Tiered SaaS Subscription Matrix */}
      <div className="space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl lg:text-3xl font-black uppercase text-heritage-parchment">
            Tiered SaaS Subscription Model
          </h2>
          <p className="text-xs text-heritage-400 uppercase tracking-widest font-black">
            Predictable Recurring Revenue Scaled to Vault Storage
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`relative bg-heritage-900 border ${
                tier.popular ? 'border-heritage-gold shadow-xl shadow-heritage-gold/10' : 'border-heritage-800'
              } rounded-3xl p-8 space-y-6 flex flex-col justify-between`}
            >
              {tier.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-heritage-gold text-heritage-black text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
                  Primary Consumer Tier
                </span>
              )}

              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-black text-heritage-parchment uppercase">{tier.name}</h3>
                    <span className="text-xs text-heritage-gold font-mono font-bold">{tier.storage} Storage</span>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-black text-heritage-parchment">
                      {tier.price === 0 ? 'Free' : `$${tier.price}`}
                    </span>
                    {tier.price > 0 && <span className="text-xs text-heritage-400">/mo</span>}
                  </div>
                </div>
                <p className="text-xs text-heritage-400 leading-relaxed">{tier.desc}</p>
              </div>

              <div className="pt-4 border-t border-heritage-800 text-[11px] text-heritage-400 space-y-2">
                {tier.features.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-heritage-gold shrink-0"></span>
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3b. Live CloudWatch Business KPI Dashboard */}
      <div className="bg-heritage-900 border border-heritage-gold/30 rounded-3xl p-8 lg:p-12 space-y-8 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <span className="text-xs font-black uppercase tracking-widest text-heritage-gold flex items-center gap-2">
              <Activity size={16} /> Live AWS CloudWatch Observability
            </span>
            <h2 className="text-2xl lg:text-3xl font-black uppercase text-heritage-parchment">
              Live Business KPI Telemetry
            </h2>
            <p className="text-xs text-heritage-400 leading-relaxed">
              Real-time production metrics emitted every 15 minutes by our scheduled EventBridge Lambda (<code className="text-heritage-gold font-mono font-bold">kpiReporter.js</code>) directly to AWS CloudWatch, tracking Total Vaults Created, Total Registered Users, Total S3 Storage (GB), and Average Storage Per Vault.
            </p>
          </div>
          <a
            href="https://cloudwatch.amazonaws.com/dashboard.html?dashboard=Alexandria-Business-KPIs&context=eyJSIjoidXMtZWFzdC0xIiwiRCI6ImN3LWRiLTU3NTk5MjY2ODYxNiIsIlUiOiJ1cy1lYXN0LTFfMzRwN2trNE1QIiwiQyI6IjY1aHJmODhqcHI5bHU5aDNxb3Bzb24yYzBzIiwiSSI6InVzLWVhc3QtMTo4NDBiZjA4YS1hOTliLTQ3Y2ItYmJiZC1mMTg3NjJlNWNlNWUiLCJPIjoiYXJuOmF3czppYW06OjU3NTk5MjY2ODYxNjpyb2xlL3NlcnZpY2Utcm9sZS9DV0RCU2hhcmluZy1QdWJsaWNSZWFkT25seUFjY2Vzcy0yWUQzTEZYMCIsIk0iOiJQdWJsaWMifQ=="
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-heritage-gold text-heritage-black font-black px-6 py-3.5 rounded-xl hover:bg-heritage-gold/90 transition-all text-xs uppercase tracking-wider shadow-lg shadow-heritage-gold/10 whitespace-nowrap shrink-0"
          >
            <span>Open Live AWS Dashboard</span>
            <ExternalLink size={14} />
          </a>
        </div>

        {/* Embedded Public Dashboard iFrame */}
        <div className="relative w-full rounded-2xl border border-heritage-gold/30 overflow-hidden bg-heritage-black shadow-2xl h-[550px] lg:h-[650px]">
          <iframe
            src="https://cloudwatch.amazonaws.com/dashboard.html?dashboard=Alexandria-Business-KPIs&context=eyJSIjoidXMtZWFzdC0xIiwiRCI6ImN3LWRiLTU3NTk5MjY2ODYxNiIsIlUiOiJ1cy1lYXN0LTFfMzRwN2trNE1QIiwiQyI6IjY1aHJmODhqcHI5bHU5aDNxb3Bzb24yYzBzIiwiSSI6InVzLWVhc3QtMTo4NDBiZjA4YS1hOTliLTQ3Y2ItYmJiZC1mMTg3NjJlNWNlNWUiLCJPIjoiYXJuOmF3czppYW06OjU3NTk5MjY2ODYxNjpyb2xlL3NlcnZpY2Utcm9sZS9DV0RCU2hhcmluZy1QdWJsaWNSZWFkT25seUFjY2Vzcy0yWUQzTEZYMCIsIk0iOiJQdWJsaWMifQ=="
            title="Alexandria-Business-KPIs Live CloudWatch Dashboard"
            className="w-full h-full border-none rounded-2xl"
            loading="lazy"
          />
        </div>
      </div>

      {/* 4. Interactive Financial ROI & Revenue Simulator */}
      <div className="bg-heritage-900 border border-heritage-gold/30 rounded-3xl p-8 lg:p-12 space-y-10 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-xs font-black uppercase tracking-widest text-heritage-gold flex items-center gap-2">
              <Activity size={16} /> Interactive Financial Simulator
            </span>
            <h2 className="text-2xl lg:text-3xl font-black uppercase text-heritage-parchment">
              SaaS Revenue &amp; Margin Simulator
            </h2>
            <p className="text-xs text-heritage-400">
              Adjust customer volume and average subscription pricing to simulate platform growth and gross margins.
            </p>
          </div>
          <div className="bg-heritage-black border border-heritage-gold/40 px-6 py-3 rounded-2xl text-center">
            <span className="text-[10px] font-black uppercase tracking-widest text-heritage-400 block">Projected Gross Margin</span>
            <span className="text-3xl font-black text-heritage-gold">{grossMarginPercent}%</span>
          </div>
        </div>

        {/* Interactive Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-heritage-black/60 p-6 lg:p-8 rounded-2xl border border-heritage-800">
          <div className="space-y-3">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-heritage-parchment uppercase">Active Paying Customer Vaults</span>
              <span className="text-heritage-gold font-mono">{customerCount.toLocaleString()} Vaults</span>
            </div>
            <input
              type="range"
              min="1000"
              max="100000"
              step="1000"
              value={customerCount}
              onChange={(e) => setCustomerCount(Number(e.target.value))}
              className="w-full accent-heritage-gold cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-heritage-400 font-mono">
              <span>1,000</span>
              <span>50,000</span>
              <span>100,000 Vaults</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-heritage-parchment uppercase">Average Revenue Per User (ARPU)</span>
              <span className="text-heritage-gold font-mono">${arpu.toFixed(2)}/mo</span>
            </div>
            <input
              type="range"
              min="8.99"
              max="49.99"
              step="0.50"
              value={arpu}
              onChange={(e) => setArpu(Number(e.target.value))}
              className="w-full accent-heritage-gold cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-heritage-400 font-mono">
              <span>$8.99 (Base)</span>
              <span>$24.99 (Legacy)</span>
              <span>$49.99 (Archival)</span>
            </div>
          </div>
        </div>

        {/* Live Revenue Metric Output Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-heritage-black p-6 rounded-2xl border border-heritage-800 space-y-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-heritage-400">Monthly Recurring Revenue (MRR)</span>
            <p className="text-2xl lg:text-3xl font-black text-heritage-parchment">${monthlyRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
          </div>

          <div className="bg-heritage-black p-6 rounded-2xl border border-heritage-800 space-y-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-heritage-gold">Annual Run Rate (ARR)</span>
            <p className="text-2xl lg:text-3xl font-black text-heritage-gold">${annualRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
          </div>

          <div className="bg-heritage-black p-6 rounded-2xl border border-heritage-800 space-y-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-heritage-400">Est. AWS FinOps Infrastructure Cost</span>
            <p className="text-2xl lg:text-3xl font-black text-red-400">${totalMonthlyCost.toLocaleString(undefined, { maximumFractionDigits: 0 })}/mo</p>
          </div>

          <div className="bg-heritage-black p-6 rounded-2xl border border-heritage-800 space-y-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-heritage-400">Net Monthly Gross Profit</span>
            <p className="text-2xl lg:text-3xl font-black text-green-400">${monthlyGrossProfit.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
          </div>
        </div>

        {/* FinOps Cost Math Explanatory Card */}
        <div className="bg-heritage-black/80 border border-heritage-gold/20 rounded-2xl p-6 lg:p-8 space-y-4 font-sans">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-sm font-black uppercase text-heritage-gold flex items-center gap-2">
              <Calculator size={16} /> How We Calculate Our &gt;82% Gross Profit Margin
            </h3>
            <span className="text-[10px] font-mono text-heritage-400">AWS Direct COGS Breakdown</span>
          </div>
          <p className="text-xs text-heritage-400 leading-relaxed">
            In SaaS, <strong>Gross Margin = (Revenue - Direct Cloud Infrastructure COGS) / Revenue</strong>. For a standard <strong>$8.99/mo (200 GB Base Vault)</strong> or <strong>$12.50 ARPU</strong> user, our serverless AWS architecture delivers high gross profit margins through strategic storage stratification and serverless compute:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono pt-1">
            <div className="bg-heritage-900/80 p-3.5 rounded-xl border border-heritage-800 space-y-1">
              <span className="text-heritage-gold font-bold block text-[11px] font-sans">1. Storage ($1.18/mo)</span>
              <span className="text-[10px] text-heritage-400 block leading-normal">20 GB active HLS in S3 Standard ($0.46) + 180 GB raw backup in S3 Glacier Instant Retrieval ($0.72).</span>
            </div>
            <div className="bg-heritage-900/80 p-3.5 rounded-xl border border-heritage-800 space-y-1">
              <span className="text-heritage-gold font-bold block text-[11px] font-sans">2. CDN Bandwidth ($0.85/mo)</span>
              <span className="text-[10px] text-heritage-400 block leading-normal">CloudFront edge delivery for ~10 hours/mo active family HLS video streaming (~10 GB transferred).</span>
            </div>
            <div className="bg-heritage-900/80 p-3.5 rounded-xl border border-heritage-800 space-y-1">
              <span className="text-heritage-gold font-bold block text-[11px] font-sans">3. Compute &amp; DB ($0.08/mo)</span>
              <span className="text-[10px] text-heritage-400 block leading-normal">Serverless AWS Lambda BFF, API Gateway, and DynamoDB Single-Table range queries.</span>
            </div>
            <div className="bg-heritage-900/80 p-3.5 rounded-xl border border-heritage-800 space-y-1">
              <span className="text-heritage-gold font-bold block text-[11px] font-sans">4. AI Analysis ($0.02/mo)</span>
              <span className="text-[10px] text-heritage-400 block leading-normal">Bedrock Claude Haiku vision analysis on 3x3 keyframe grids for new monthly uploads.</span>
            </div>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-heritage-gold font-mono font-bold border-t border-heritage-800/80 gap-1">
            <span>Total Direct AWS COGS per User: ~$2.13 / month</span>
            <span>Net Revenue Retention: $10.37 / user ($12.50 ARPU) = 83.0% Gross Margin</span>
          </div>
        </div>
      </div>

      {/* 5. 2-Stage Capital Strategy & Projected Use of Funds */}
      <div className="bg-heritage-900 border border-heritage-gold/30 rounded-3xl p-8 lg:p-12 space-y-10 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <span className="text-xs font-black uppercase tracking-widest text-heritage-gold flex items-center gap-2">
              <PieChart size={16} /> Capital Efficiency &amp; 2-Stage Growth Roadmap
            </span>
            <h2 className="text-2xl lg:text-3xl font-black uppercase text-heritage-parchment">
              Execution Roadmap &amp; Use of Funds
            </h2>
            <p className="text-xs text-heritage-400 leading-relaxed">
              <strong className="text-heritage-gold">Zero Engineering Risk:</strong> 100% of the Alexandria+ core platform is fully built, serverless, and self-scaling. <strong className="text-heritage-parchment">0% of capital is spent on engineering headcount</strong>—100% of funds directly accelerate customer acquisition, channel partner onboarding, and brand awareness.
            </p>
          </div>
          <div className="bg-heritage-black border border-heritage-gold/40 px-6 py-4 rounded-2xl text-center shrink-0">
            <span className="text-[10px] font-black uppercase tracking-widest text-heritage-gold block">Stage 2 Seed Raise Target</span>
            <span className="text-3xl font-black text-heritage-parchment">$2.0M <span className="text-xs font-normal text-heritage-400">(24-Mo Runway)</span></span>
          </div>
        </div>

        {/* 2-Stage Growth Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-heritage-black/60 p-6 lg:p-8 rounded-2xl border border-heritage-800">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-heritage-800 pb-3">
              <h3 className="text-base font-black text-heritage-gold uppercase">Stage 1 — Autopilot &amp; PMF Validation</h3>
              <span className="text-[10px] bg-heritage-gold/10 text-heritage-gold border border-heritage-gold/30 px-2 py-0.5 rounded font-mono uppercase">Current Phase</span>
            </div>
            <ul className="space-y-2 text-xs text-heritage-400">
              <li className="flex items-start gap-2">
                <span className="text-heritage-gold font-bold">✓</span>
                <span><strong>$0 Founder Salary Required:</strong> Platform operates 100% automated on AWS serverless with zero idle maintenance overhead.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-heritage-gold font-bold">✓</span>
                <span><strong>Organic Channel Acquisition:</strong> Onboard local B2B digitization shop partners and drive initial subscriber growth.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-heritage-gold font-bold">✓</span>
                <span><strong>Target Metric:</strong> Reach $10,000 – $15,000 MRR ($120k – $180k ARR) at &gt;82% gross margins on autopilot.</span>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-heritage-800 pb-3">
              <h3 className="text-base font-black text-heritage-parchment uppercase">Stage 2 — $2.0M Institutional Seed Raise</h3>
              <span className="text-[10px] bg-heritage-parchment/10 text-heritage-parchment border border-heritage-800 px-2 py-0.5 rounded font-mono uppercase">Growth Scaling</span>
            </div>
            <ul className="space-y-2 text-xs text-heritage-400">
              <li className="flex items-start gap-2">
                <span className="text-heritage-gold font-bold">✓</span>
                <span><strong>$500k (24 Months):</strong> $250,000/yr full-time founder executive compensation (matching Senior L5 SDE market baseline).</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-heritage-gold font-bold">✓</span>
                <span><strong>$1.2M Marketing &amp; Sales:</strong> Scale Meta/Google performance ads and expand B2B digitization shop sales reps.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-heritage-gold font-bold">✓</span>
                <span><strong>$300k Reserve &amp; Ops:</strong> Legal, compliance, security audits, and multi-region infrastructure reserves.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Visual Allocation Progress Bars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-heritage-black p-6 rounded-2xl border border-heritage-800 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-black text-heritage-gold">60%</span>
              <Megaphone size={24} className="text-heritage-gold/80" />
            </div>
            <div>
              <h3 className="text-sm font-black text-heritage-parchment uppercase">Performance Ad Acquisition ($1.2M)</h3>
              <p className="text-[11px] text-heritage-400 mt-1 leading-relaxed">
                Direct-to-Consumer paid social campaigns (Meta, Google, YouTube) targeting family archivists, parents, and genealogy communities.
              </p>
            </div>
            <div className="w-full bg-heritage-900 rounded-full h-2 overflow-hidden border border-heritage-800">
              <div className="bg-heritage-gold h-full w-[60%]"></div>
            </div>
          </div>

          <div className="bg-heritage-black p-6 rounded-2xl border border-heritage-800 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-black text-heritage-sunset">25%</span>
              <Users size={24} className="text-heritage-sunset/80" />
            </div>
            <div>
              <h3 className="text-sm font-black text-heritage-parchment uppercase">Full-Time Founder Execution ($500k)</h3>
              <p className="text-[11px] text-heritage-400 mt-1 leading-relaxed">
                Allocates $250,000/yr market-aligned founder compensation (24-month runway) enabling 100% full-time commitment and executive GTM leadership.
              </p>
            </div>
            <div className="w-full bg-heritage-900 rounded-full h-2 overflow-hidden border border-heritage-800">
              <div className="bg-heritage-sunset h-full w-[25%]"></div>
            </div>
          </div>

          <div className="bg-heritage-black p-6 rounded-2xl border border-heritage-800 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-black text-heritage-parchment">15%</span>
              <Handshake size={24} className="text-heritage-parchment/80" />
            </div>
            <div>
              <h3 className="text-sm font-black text-heritage-parchment uppercase">B2B Channels &amp; PR ($300k)</h3>
              <p className="text-[11px] text-heritage-400 mt-1 leading-relaxed">
                Digitization shop onboarding kits, trade show presence, PR media agency outreach, and legal governance.
              </p>
            </div>
            <div className="w-full bg-heritage-900 rounded-full h-2 overflow-hidden border border-heritage-800">
              <div className="bg-heritage-parchment h-full w-[15%]"></div>
            </div>
          </div>
        </div>

        {/* Operational Angel & Advisor Invitation */}
        <div className="bg-heritage-black/80 border border-heritage-gold/30 rounded-2xl p-6 lg:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2">
            <h4 className="text-sm font-black uppercase text-heritage-gold flex items-center gap-2">
              <Target size={16} /> Operational Angels &amp; Growth Advisory Opportunity
            </h4>
            <p className="text-xs text-heritage-400 leading-relaxed max-w-2xl">
              We actively welcome operational angel investors, former Consumer SaaS VPs of Marketing, and B2B Channel Leaders. We offer Strategic Advisory Shares (0.5%–1.5% FAST agreement) and SAFE side-letters for active GTM guidance and warm agency introductions.
            </p>
          </div>
        </div>
      </div>

      {/* 6. Technical Due Diligence & Codebase Link */}
      <div className="bg-gradient-to-r from-heritage-900 to-heritage-black border border-heritage-gold/40 rounded-3xl p-8 lg:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
        <div className="space-y-3 max-w-2xl">
          <span className="text-xs font-black uppercase tracking-widest text-heritage-gold flex items-center gap-2">
            <Database size={16} /> Technical Due Diligence
          </span>
          <h2 className="text-2xl lg:text-3xl font-black uppercase text-heritage-parchment">
            Examine Our Open Codebase Architecture
          </h2>
          <p className="text-xs text-heritage-400 leading-relaxed">
            For technical investors, software architects, and partners evaluating our implementation: Alexandria+ is built on an enterprise-grade AWS Serverless infrastructure (CDK, ECS Fargate, Lambda, DynamoDB Single-Table Design, Bedrock LLM, and Media3 ExoPlayer).
          </p>
        </div>

        <a
          href="https://github.com/anlalama1/Personal-Video-Streaming-Service"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-3 bg-heritage-gold text-heritage-black font-black px-8 py-4 rounded-2xl hover:bg-heritage-gold/90 transition-all shadow-lg shadow-heritage-gold/20 whitespace-nowrap text-sm tracking-wider uppercase"
        >
          <span>Explore GitHub Repo</span>
          <ExternalLink size={18} />
        </a>
      </div>

    </div>
  );
};

export default Investors;
