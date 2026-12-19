/**
 * ============================================================================
 * Smart TV Device Code Pairing Page (/begintv)
 * ============================================================================
 * Enterprise Architecture Strategy: 10-Foot Smart TV Activation Engine.
 * Allows users to enter a 5-digit numeric TV pairing code (e.g. 84920) or scan
 * a TV QR code to pair their Amazon Fire TV / Android TV device with their vault.
 */

import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Tv, CheckCircle2, AlertCircle, Sparkles, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export const BeginTv: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, userProfile } = useAuth();

  const codeFromUrl = searchParams.get('code') || '';
  const [code, setCode] = useState<string>(codeFromUrl);
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (codeFromUrl) {
      setCode(codeFromUrl);
    }
  }, [codeFromUrl]);

  const handlePairSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim();
    if (!cleanCode || cleanCode.length !== 5) {
      setError('Please enter a valid 5-digit numeric TV code.');
      return;
    }

    if (!user || !userProfile.familyId) {
      setError('You must be signed in to an active Family Vault to pair a Smart TV.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await api.post('tv/pair', { code: cleanCode });
      if (res.data.success) {
        setSuccess(true);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to pair Smart TV.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-heritage-black text-heritage-parchment pt-28 pb-20 px-6 max-w-xl mx-auto flex flex-col justify-center animate-in fade-in duration-300">
      <div className="bg-heritage-900 border border-heritage-gold/30 rounded-3xl p-8 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-heritage-gold/10 border border-heritage-gold/30 text-heritage-gold text-xs font-black uppercase tracking-widest">
            <Tv size={14} /> Smart TV Device Pairing
          </div>
          <h1 className="text-3xl font-black uppercase text-heritage-parchment">
            Connect Your Smart TV
          </h1>
          <p className="text-xs text-heritage-400">
            Enter the 5-digit numeric code displayed on your Amazon Fire TV or Android TV screen to activate 10-foot streaming.
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/40 rounded-2xl p-4 flex items-center gap-3 text-xs text-red-300">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success ? (
          <div className="bg-emerald-500/10 border border-emerald-500/40 rounded-2xl p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
              <CheckCircle2 size={28} />
            </div>
            <h3 className="text-xl font-black text-heritage-parchment uppercase">Smart TV Paired!</h3>
            <p className="text-xs text-heritage-400 leading-relaxed">
              Your Fire TV is now connected to Family Vault <strong className="text-heritage-gold font-mono">{userProfile.familyId}</strong>. Look at your TV screen—it will auto-refresh into your video catalog!
            </p>
            <button
              onClick={() => navigate('/')}
              className="w-full bg-heritage-gold text-heritage-black font-black py-3.5 rounded-xl hover:bg-heritage-gold/90 transition-all text-xs tracking-wider uppercase"
            >
              Go to Home Catalog
            </button>
          </div>
        ) : (
          <form onSubmit={handlePairSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-heritage-gold block">
                5-Digit TV Pairing Code
              </label>
              <input
                type="text"
                maxLength={5}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                placeholder="e.g. 84920"
                className="w-full bg-heritage-black border border-heritage-gold/40 rounded-2xl px-6 py-4 text-center font-mono font-black text-2xl tracking-[0.3em] text-heritage-gold focus:outline-none focus:border-heritage-gold uppercase placeholder:tracking-normal placeholder:font-sans placeholder:text-sm placeholder:text-heritage-800"
              />
            </div>

            <button
              type="submit"
              disabled={loading || code.trim().length !== 5}
              className="w-full bg-heritage-gold text-heritage-black font-black py-4 rounded-2xl hover:bg-heritage-gold/90 transition-all text-sm tracking-widest uppercase disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-heritage-gold/10"
            >
              {loading ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <>
                  <Sparkles size={16} />
                  <span>Pair TV Device</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default BeginTv;
