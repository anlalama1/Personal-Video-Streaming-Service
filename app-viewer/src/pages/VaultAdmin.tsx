import React, { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { TIER_OPTIONS } from '../config/subscriptionConfig';
import api from '../api';

interface VaultMember {
  username: string;
  email: string;
  isAdmin: boolean;
  isApproved: boolean;
  isCurrentUser: boolean;
  enabled: boolean;
  status: string;
}

interface VaultVideo {
  videoId: string;
  title: string;
  genre: string;
  releaseYear: string;
  description: string;
  tags: string[];
  familyId: string;
  transcodeStatus: string;
}

interface SubscriptionInfo {
  subscriptionTier: string;
  displayName: string;
  maxStorageBytes: number;
  maxVideoDurationSec: number;
  aiTokensRemaining: number;
  maxVaultMembers: number;
}

const requestErrorMessage = (error: unknown, fallback: string) => {
  if (axios.isAxiosError<{ error?: string; message?: string }>(error)) {
    return error.response?.data?.error || error.response?.data?.message || error.message || fallback;
  }
  return error instanceof Error ? error.message : fallback;
};

const VaultAdmin = () => {
  const { userProfile } = useAuth();
  const navigate = useNavigate();
  const [members, setMembers] = useState<VaultMember[]>([]);
  const [videos, setVideos] = useState<VaultVideo[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<VaultVideo | null>(null);
  const [subInfo, setSubInfo] = useState<SubscriptionInfo | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgradingTier, setUpgradingTier] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const fetchSubscription = useCallback(async () => {
    try {
      const res = await api.get<SubscriptionInfo>('vault/subscription');
      setSubInfo(res.data);
    } catch (err) {
      console.warn('Subscription fetch error:', err);
    }
  }, []);

  const refresh = useCallback(async () => {
    setError('');
    try {
      const [memberResponse, videoResponse] = await Promise.all([
        api.get<VaultMember[]>('vault/members'),
        api.get<VaultVideo[]>('catalog?adminView=true')
      ]);
      setMembers(memberResponse.data);
      setVideos(videoResponse.data.filter(video =>
        video.familyId === userProfile.familyId && video.transcodeStatus === 'COMPLETED'
      ));
      fetchSubscription();
    } catch (requestError) {
      setError(requestErrorMessage(requestError, 'Unable to load family vault data.'));
    }
  }, [userProfile.familyId, fetchSubscription]);

  useEffect(() => {
    if (userProfile.familyId && userProfile.isAdmin) {
      refresh();
    }
  }, [userProfile.familyId, userProfile.isAdmin, refresh]);

  const handleInstantUpgrade = async (targetTier: string) => {
    setUpgradingTier(true);
    setError('');
    try {
      // Execute Stripe Checkout session request (logs skeleton message on backend)
      await api.post('vault/subscription/checkout-session', { targetTier }).catch(() => null);
      const res = await api.post('vault/subscription/upgrade', { targetTier });
      setNotice(res.data.message || 'Subscription tier successfully upgraded.');
      setShowUpgradeModal(false);
      fetchSubscription();
    } catch (err) {
      setError(requestErrorMessage(err, 'Failed to upgrade subscription tier.'));
    } finally {
      setUpgradingTier(false);
    }
  };

  const performMemberAction = async (username: string, action: 'approve' | 'promote' | 'demote' | 'ban' | 'reject') => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await api.post(`vault/members/${action}`, { username });
      setNotice(`Member ${action} executed successfully.`);
      await refresh();
    } catch (requestError) {
      setError(requestErrorMessage(requestError, `Failed to ${action} member.`));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveVideoEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedVideo) return;

    setBusy(true);
    setError('');
    setNotice('');

    const form = new FormData(e.currentTarget);
    const updated = {
      title: String(form.get('title') || ''),
      genre: String(form.get('genre') || ''),
      releaseYear: String(form.get('releaseYear') || ''),
      description: String(form.get('description') || ''),
      tags: String(form.get('tags') || '').split(',').map(tag => tag.trim()).filter(Boolean)
    };

    try {
      await api.put(`vault/videos/${encodeURIComponent(selectedVideo.videoId)}`, updated);
      setNotice('Video metadata updated.');
      setSelectedVideo(null);
      await refresh();
    } catch (requestError) {
      setError(requestErrorMessage(requestError, 'Unable to update video.'));
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteVideo = async (video: VaultVideo) => {
    if (!window.confirm(`Delete "${video.title}"?`)) return;

    setBusy(true);
    setError('');
    setNotice('');

    try {
      await api.delete(`catalog/${encodeURIComponent(video.videoId)}/${encodeURIComponent(userProfile.familyId || '')}`);
      setNotice('Video moved to trash.');
      await refresh();
    } catch (requestError) {
      setError(requestErrorMessage(requestError, 'Unable to delete video.'));
    } finally {
      setBusy(false);
    }
  };

  if (!userProfile.isAdmin) return null;

  return (
    <main className="min-h-screen bg-heritage-black px-5 pb-16 pt-28 text-heritage-parchment lg:px-12">
      <div className="mx-auto max-w-6xl space-y-10">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.25em] text-heritage-gold">Family Vault Governance</p>
            <h1 className="mt-2 text-3xl font-black uppercase tracking-tight">Vault Administration</h1>
            <p className="mt-2 text-sm text-heritage-400">Vault: {userProfile.familyId}</p>
          </div>
          <button onClick={() => void refresh()} disabled={busy} className="rounded-xl border border-heritage-gold/40 px-4 py-2 text-xs font-black uppercase text-heritage-gold disabled:opacity-50">
            Refresh
          </button>
        </header>

        {error && <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">{error}</p>}
        {notice && <p role="status" className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-300">{notice}</p>}

        {/* Subscription Tier & Quota Card */}
        <section className="rounded-2xl border border-heritage-gold/30 bg-heritage-900/80 p-6 space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-heritage-800 pb-4">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase text-heritage-gold bg-heritage-gold/10 px-2.5 py-0.5 rounded border border-heritage-gold/30">
                Current Plan: {subInfo?.displayName || 'Free Starter'}
              </span>
              <h2 className="text-xl font-black uppercase text-heritage-parchment pt-2">Vault Subscription Tier</h2>
              <p className="text-xs text-heritage-400">Manage storage quotas, AI token allocations, and member limits for Family Vault {userProfile.familyId}.</p>
            </div>
            <button
              onClick={() => setShowUpgradeModal(true)}
              className="inline-flex items-center justify-center gap-2 bg-heritage-gold text-heritage-black font-black px-5 py-3 rounded-xl hover:bg-heritage-gold/90 transition-all text-xs uppercase tracking-wider shadow-lg shadow-heritage-gold/10 whitespace-nowrap"
            >
              <span>Upgrade Vault Subscription</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
            <div className="bg-heritage-black/80 p-3.5 rounded-xl border border-heritage-800">
              <span className="text-heritage-400 block text-[10px] uppercase">Storage Capacity</span>
              <span className="text-sm font-bold text-heritage-parchment block pt-1">
                {(subInfo?.maxStorageBytes ? (subInfo.maxStorageBytes / (1024 * 1024 * 1024)).toFixed(0) : '2')} GB
              </span>
            </div>
            <div className="bg-heritage-black/80 p-3.5 rounded-xl border border-heritage-800">
              <span className="text-heritage-400 block text-[10px] uppercase">Max Clip Duration</span>
              <span className="text-sm font-bold text-heritage-parchment block pt-1">
                {subInfo?.maxVideoDurationSec === -1 ? 'Unlimited' : `${(subInfo?.maxVideoDurationSec || 300) / 60} Mins`}
              </span>
            </div>
            <div className="bg-heritage-black/80 p-3.5 rounded-xl border border-heritage-800">
              <span className="text-heritage-400 block text-[10px] uppercase">Weekly AI Tokens</span>
              <span className="text-sm font-bold text-heritage-gold block pt-1">
                {subInfo?.aiTokensRemaining === -1 ? 'Unlimited' : `${subInfo?.aiTokensRemaining ?? 10} / 10 Tokens`}
              </span>
            </div>
            <div className="bg-heritage-black/80 p-3.5 rounded-xl border border-heritage-800">
              <span className="text-heritage-400 block text-[10px] uppercase">Member Capacity</span>
              <span className="text-sm font-bold text-heritage-parchment block pt-1">
                {subInfo?.maxVaultMembers === -1 ? 'Unlimited' : `Up to ${subInfo?.maxVaultMembers || 4} Members`}
              </span>
            </div>
          </div>
        </section>

        {/* Tier Upgrade Selection Modal */}
        {showUpgradeModal && (
          <div className="fixed inset-0 z-50 bg-heritage-black/90 backdrop-blur-md flex items-center justify-center p-4 lg:p-8 animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-heritage-900 border border-heritage-gold/40 rounded-3xl p-6 lg:p-8 max-w-2xl w-full space-y-6 relative shadow-2xl">
              <div className="flex justify-between items-center border-b border-heritage-800 pb-4">
                <div>
                  <h3 className="text-xl font-black text-heritage-parchment uppercase">Select New Subscription Tier</h3>
                  <p className="text-xs text-heritage-400">Upgrade vault storage, clip caps, and AI metadata tokens for Family Vault {userProfile.familyId}.</p>
                </div>
                <button onClick={() => setShowUpgradeModal(false)} className="text-heritage-400 hover:text-heritage-parchment p-1">
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-1">
                {TIER_OPTIONS.map((tier) => (
                  <div
                    key={tier.id}
                    className={`bg-heritage-black p-5 rounded-2xl border ${
                      subInfo?.subscriptionTier === tier.id ? 'border-heritage-gold bg-heritage-gold/5' : 'border-heritage-800 hover:border-heritage-gold/50'
                    } flex flex-col justify-between space-y-4`}
                  >
                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="font-black text-sm text-heritage-parchment uppercase">{tier.name}</span>
                        <span className="text-xs font-mono font-bold text-heritage-gold">{tier.price}</span>
                      </div>
                      <span className="text-[10px] text-heritage-gold font-mono block font-bold">{tier.storage} Storage</span>
                      <p className="text-xs text-heritage-400 leading-relaxed pt-1">{tier.desc}</p>
                    </div>

                    <button
                      disabled={upgradingTier || subInfo?.subscriptionTier === tier.id}
                      onClick={() => handleInstantUpgrade(tier.id)}
                      className={`w-full py-2.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all ${
                        subInfo?.subscriptionTier === tier.id
                          ? 'bg-heritage-800 text-heritage-400 cursor-default'
                          : 'bg-heritage-gold text-heritage-black hover:bg-heritage-gold/90 shadow-md shadow-heritage-gold/10'
                      }`}
                    >
                      {subInfo?.subscriptionTier === tier.id ? 'Current Active Tier' : 'Instant Upgrade (Testing)'}
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-heritage-800 flex justify-end">
                <button
                  onClick={() => setShowUpgradeModal(false)}
                  className="bg-heritage-black border border-heritage-800 text-heritage-400 font-bold px-6 py-2.5 rounded-xl hover:bg-heritage-800 transition-colors uppercase text-xs tracking-wider"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        <section className="space-y-4">
          <h2 className="text-xl font-black uppercase">Member Roster & Access Requests</h2>
          {members.length === 0 && <p className="text-sm text-heritage-400">No family members found.</p>}
          <div className="grid gap-3">
            {members.map(member => (
              <article key={member.username} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-heritage-800 bg-heritage-900/70 p-4">
                <div className="min-w-0">
                  <p className="truncate font-bold">{member.email || member.username}</p>
                  <p className="mt-1 text-xs text-heritage-400">
                    {member.isAdmin ? 'Administrator' : member.isApproved ? 'Approved member' : 'Approval pending'} · {member.enabled ? member.status : 'Disabled'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {!member.isCurrentUser && !member.isApproved && member.enabled && (
                    <button disabled={busy} onClick={() => void performMemberAction(member.username, 'approve')} className="rounded-lg bg-heritage-gold px-3 py-2 text-xs font-black text-heritage-black disabled:opacity-50">Approve</button>
                  )}
                  {!member.isCurrentUser && !member.isApproved && member.enabled && (
                    <button disabled={busy} onClick={() => void performMemberAction(member.username, 'reject')} className="rounded-lg border border-red-500/50 px-3 py-2 text-xs font-black text-red-300 disabled:opacity-50">Reject request</button>
                  )}
                  {!member.isCurrentUser && !member.isAdmin && member.isApproved && member.enabled && (
                    <button disabled={busy} onClick={() => void performMemberAction(member.username, 'promote')} className="rounded-lg border border-heritage-gold/50 px-3 py-2 text-xs font-black text-heritage-gold disabled:opacity-50">Promote</button>
                  )}
                  {!member.isCurrentUser && member.isAdmin && member.enabled && (
                    <button disabled={busy} onClick={() => void performMemberAction(member.username, 'demote')} className="rounded-lg border border-heritage-gold/50 px-3 py-2 text-xs font-black text-heritage-gold disabled:opacity-50">Demote</button>
                  )}
                  {!member.isCurrentUser && (member.isApproved || member.isAdmin) && member.enabled && (
                    <button disabled={busy} onClick={() => void performMemberAction(member.username, 'ban')} className="rounded-lg border border-red-500/50 px-3 py-2 text-xs font-black text-red-300 disabled:opacity-50">Ban</button>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-black uppercase">Published Family Catalog</h2>
          {videos.length === 0 && <p className="text-sm text-heritage-400">No published videos in this vault.</p>}
          <div className="grid gap-3">
            {videos.map(video => (
              <article key={video.videoId} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-heritage-800 bg-heritage-900/70 p-4">
                <div className="min-w-0">
                  <p className="truncate font-bold">{video.title}</p>
                  <p className="mt-1 text-xs text-heritage-400">{video.genre} · {video.releaseYear}</p>
                </div>
                <div className="flex gap-2">
                  <button disabled={busy} onClick={() => setSelectedVideo(video)} className="rounded-lg border border-heritage-800 px-3 py-2 text-xs font-bold text-heritage-parchment hover:bg-heritage-800 disabled:opacity-50">Edit</button>
                  <button disabled={busy} onClick={() => void handleDeleteVideo(video)} className="rounded-lg border border-red-500/50 px-3 py-2 text-xs font-bold text-red-300 hover:bg-red-500/10 disabled:opacity-50">Delete</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {selectedVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <form onSubmit={e => void handleSaveVideoEdit(e)} className="w-full max-w-lg space-y-4 rounded-2xl border border-heritage-800 bg-heritage-900 p-6">
            <h3 className="text-lg font-black uppercase">Edit Video Metadata</h3>
            <div>
              <label className="text-[10px] font-black uppercase text-heritage-400">Title</label>
              <input name="title" defaultValue={selectedVideo.title} required className="mt-1 w-full rounded-xl border border-heritage-800 bg-heritage-black p-3 text-sm" />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-heritage-400">Genre</label>
              <input name="genre" defaultValue={selectedVideo.genre} required className="mt-1 w-full rounded-xl border border-heritage-800 bg-heritage-black p-3 text-sm" />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-heritage-400">Release Year</label>
              <input name="releaseYear" defaultValue={selectedVideo.releaseYear} required className="mt-1 w-full rounded-xl border border-heritage-800 bg-heritage-black p-3 text-sm" />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-heritage-400">Description</label>
              <textarea name="description" defaultValue={selectedVideo.description} rows={3} className="mt-1 w-full rounded-xl border border-heritage-800 bg-heritage-black p-3 text-sm" />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase text-heritage-400">Tags (comma-separated)</label>
              <input name="tags" defaultValue={selectedVideo.tags.join(', ')} className="mt-1 w-full rounded-xl border border-heritage-800 bg-heritage-black p-3 text-sm" />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setSelectedVideo(null)} className="rounded-xl border border-heritage-800 px-4 py-2 text-xs font-bold uppercase">Cancel</button>
              <button type="submit" disabled={busy} className="rounded-xl bg-heritage-gold px-4 py-2 text-xs font-black uppercase text-heritage-black disabled:opacity-50">Save</button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
};

export default VaultAdmin;
