import React, { useState, useEffect } from 'react';
import { Award, Check, RefreshCw, AlertCircle, Link, Unlink, Globe, Search } from 'lucide-react';
import { UserProfile, PlatformType } from '../types';
import { PLATFORMS } from '../data';
import { ApiService, PlatformStats } from '../utils/api_service';

interface PlatformsViewProps {
  user: UserProfile;
  onUpdateHandles: (platform: string, handle: string) => void;
}

export default function PlatformsView({ user, onUpdateHandles }: PlatformsViewProps) {
  // Local state for tracking handle input values
  const [inputs, setInputs] = useState<Record<string, string>>({
    codeforces: user.handle_cf || '',
    atcoder: user.handle_atcoder || '',
    codechef: user.handle_codechef || '',
    leetcode: user.handle_leetcode || '',
    toph: '',
    hackerrank: '',
  });

  const [stats, setStats] = useState<Record<string, PlatformStats | null>>({
    codeforces: null,
    atcoder: null,
    codechef: null,
    leetcode: null,
  });

  const [loading, setLoading] = useState(false);
  const [loadingPlatform, setLoadingPlatform] = useState<string | null>(null);
  const [successPlatform, setSuccessPlatform] = useState<string | null>(null);

  // Load real backend statistics
  const loadStats = async () => {
    setLoading(true);
    try {
      const res = await ApiService.getUserStats();
      setStats({
        codeforces: res.platforms.codeforces,
        leetcode: res.platforms.leetcode,
        codechef: res.platforms.codechef,
        atcoder: res.platforms.atcoder,
      });
    } catch (error) {
      console.error('Failed to fetch platform stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, [user.handle_cf, user.handle_leetcode, user.handle_codechef, user.handle_atcoder]);

  const handleConnect = async (platId: string) => {
    const handleValue = inputs[platId].trim();
    if (!handleValue) return;

    setLoadingPlatform(platId);

    try {
      // Trigger update on parent, which syncs to server profile database
      await onUpdateHandles(platId, handleValue);
      setSuccessPlatform(platId);
      
      // Reload stats
      await loadStats();
      
      setTimeout(() => {
        setSuccessPlatform(null);
      }, 3000);
    } catch (err) {
      console.error('Error connecting handle:', err);
    } finally {
      setLoadingPlatform(null);
    }
  };

  const handleDisconnect = async (platId: string) => {
    try {
      await onUpdateHandles(platId, '');
      setInputs(prev => ({ ...prev, [platId]: '' }));
      // Clear local stats for that platform
      setStats(prev => ({ ...prev, [platId]: null }));
    } catch (err) {
      console.error('Error disconnecting handle:', err);
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div>
        <h2 className="font-display font-bold text-3xl tracking-tight text-slate-900">Platforms Sync</h2>
        <p className="text-sm text-slate-500 mt-1">Connect your handles to fetch active ratings, solved counts, and configure custom notification rules.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.entries(PLATFORMS).map(([key, config]) => {
          if (key === 'others') return null; // Skip non-coding container
          
          const pStats = stats[key];
          const isConnected = key === 'codeforces' ? !!user.handle_cf :
                              key === 'atcoder' ? !!user.handle_atcoder :
                              key === 'codechef' ? !!user.handle_codechef :
                              key === 'leetcode' ? !!user.handle_leetcode : false;

          const isCurrentlyLoading = loadingPlatform === key;
          const isCurrentlySuccess = successPlatform === key;

          return (
            <div key={key} className="bg-white border border-slate-900/5 rounded-[24px] p-6 shadow-xs flex flex-col justify-between hover:scale-[1.01] transition-transform duration-300">
              <div>
                {/* Platform Header Row */}
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-center text-xl">
                      {config.logo}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">{config.name}</h4>
                      <a 
                        href={config.websiteUrl} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-[10px] text-slate-400 hover:text-slate-600 font-medium flex items-center gap-0.5 mt-0.5"
                      >
                        Visit site <Globe size={8} />
                      </a>
                    </div>
                  </div>

                  <span className={`px-2.5 py-1 text-[10px] font-semibold rounded-full ${
                    isConnected 
                      ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                      : 'bg-slate-50 text-slate-500 border border-slate-100'
                  }`}>
                    {isConnected ? 'Linked' : 'Not Linked'}
                  </span>
                </div>

                {/* Handle input form / Status feedback */}
                {isConnected ? (
                  <div className="bg-slate-50/50 p-4.5 rounded-2xl border border-slate-50 mb-5">
                    <span className="text-[9px] text-slate-400 font-semibold uppercase font-mono block mb-1">Linked Profile</span>
                    <div className="flex items-center justify-between font-mono">
                      <span className="text-sm font-bold text-slate-800">
                        @{key === 'codeforces' ? user.handle_cf : key === 'atcoder' ? user.handle_atcoder : key === 'codechef' ? user.handle_codechef : user.handle_leetcode}
                      </span>
                      <button 
                        onClick={() => handleDisconnect(key)}
                        className="text-[10px] font-semibold text-rose-500 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Unlink size={11} /> Disconnect
                      </button>
                    </div>

                    {/* Stats details if active */}
                    {pStats ? (
                      <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-100">
                        <div>
                          <span className="text-[9px] text-slate-400 block">Rating / Rank</span>
                          <span className="text-xs font-bold text-slate-700 block mt-0.5 truncate" title={`${pStats.currentRating || 'Unrated'} ${pStats.rank ? `(${pStats.rank})` : ''}`}>
                            {pStats.currentRating ? `${pStats.currentRating} ` : ''}
                            {pStats.rank ? `(${pStats.rank})` : 'Unrated'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 block">Solved Problems</span>
                          <span className="text-xs font-bold text-slate-700 block mt-0.5">
                            {pStats.solvedProblems}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-100 text-xs text-slate-400">
                        <RefreshCw size={11} className="animate-spin text-slate-500 shrink-0" />
                        <span>Querying live profile telemetry...</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5 mb-5">
                    <span className="text-[10px] text-slate-400 font-semibold block">Link Handle</span>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder={`e.g. ${key}_coder`} 
                        value={inputs[key] || ''}
                        onChange={(e) => setInputs(prev => ({ ...prev, [key]: e.target.value }))}
                        className="flex-1 bg-[#FAFBFD] border border-slate-100 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-slate-200"
                      />
                      <button 
                        onClick={() => handleConnect(key)}
                        disabled={isCurrentlyLoading || !inputs[key]?.trim()}
                        className="px-4 py-2 bg-slate-900 text-white font-semibold text-xs rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-800 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
                      >
                        {isCurrentlyLoading ? (
                          <RefreshCw size={11} className="animate-spin" />
                        ) : (
                          <Link size={11} />
                        )}
                        <span>Sync</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Feedbacks / Alerts */}
              {isCurrentlySuccess && (
                <div className="p-3 bg-emerald-50 text-emerald-700 text-xs rounded-xl border border-emerald-100 flex items-center gap-2 mb-1 animate-fade-in">
                  <Check size={14} className="shrink-0" />
                  <span>Successfully fetched profile! Syncing data.</span>
                </div>
              )}

              {/* Bottom API Details */}
              <div className="text-[10px] text-slate-400 font-mono flex justify-between items-center mt-3 pt-3 border-t border-slate-50">
                <span>API Status: 🟢 Live Proxy</span>
                <span>Interval: Instant Cache</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
