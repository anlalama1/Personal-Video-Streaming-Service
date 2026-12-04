/**
 * ============================================================================
 * Investor Pitch & SaaS Unit Economics Deck Page
 * ============================================================================
 * Enterprise Architecture Strategy: Non-Technical Financial & Vision Overview.
 * Translates Alexandria+'s technical architecture into clear SaaS unit economics,
 * market opportunities, pricing tiers, interactive revenue simulators,
 * and direct GitHub repository links for technical due diligence.
 */

import React, { useState } from 'react';
import { DollarSign, ShieldCheck, Sparkles, Film, Database, Cpu, ExternalLink, ArrowRight, Activity } from 'lucide-react';

const PRICING_TIERS = [
  { name: 'Free Starter', storage: '2 GB', price: 0, desc: 'Zero-friction onboarding hook for family invites and media previewing.' },
  { name: 'Family Base', storage: '200 GB', price: 8.99, popular: true, desc: 'Full vault access, unlimited family members, AI auto-titles, and HLS streaming.' },
  { name: 'Collector Vault', storage: '500 GB', price: 14.99, desc: 'Expanded storage for digitized tape collections and multi-camera archives.' },
  { name: 'Legacy Archive', storage: '1.0 TB', price: 24.99, desc: 'Deep archival storage for multi-generational family media libraries.' },
  { name: 'Archival Vault', storage: '2.5 TB', price: 49.99, desc: 'High-capacity vault for extensive digitized home video collections.' },
  { name: 'Museum / Estate', storage: '5.0 TB', price: 89.99, desc: 'Ultimate estate archive for historic family collections and high-bitrate media.' },
];

export const Investors: React.FC = () => {
  // Interactive Financial Simulator State
  const [customerCount, setCustomerCount] = useState<number>(10000);
  const [arpu, setArpu] = useState<number>(12.50);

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
          <Sparkles size={14} /> Investor Overview & SaaS Economics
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
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-heritage-gold"></span>
                  <span>100% Vault Privacy &amp; Isolation</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-heritage-gold"></span>
                  <span>Multi-Device Mobile &amp; Web Access</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-heritage-gold"></span>
                  <span>Adaptive HLS Video Streaming</span>
                </div>
              </div>
            </div>
          ))}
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
            <span className="text-[10px] font-black uppercase tracking-widest text-heritage-400">Annual Run Rate (ARR)</span>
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
      </div>

      {/* 5. Technical Due Diligence & Codebase Link */}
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
