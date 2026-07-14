import React, { useState } from 'react';
import { Bell, ShieldAlert, Volume2, Globe, Sparkles, Check, CheckCircle, Smartphone, AlertCircle, Play, RefreshCw } from 'lucide-react';
import { UserProfile } from '../types';
import { playNotificationSound } from '../utils/audio';

interface RemindersViewProps {
  onUpgradePro: () => void;
  proPlan: boolean;
  user: UserProfile;
}

export default function RemindersView({ onUpgradePro, proPlan, user }: RemindersViewProps) {
  // Configured alerts frequencies
  const [offsets, setOffsets] = useState({
    min15: true,
    hour1: true,
    day1: false,
  });

  const [channels, setChannels] = useState({
    browser: true,
    email: true,
    sms: false,
    discord: false,
  });

  const [soundTestActive, setSoundTestActive] = useState(false);
  const [isPermissionRequested, setIsPermissionRequested] = useState(false);

  const handleTestSound = () => {
    setSoundTestActive(true);
    
    // Play selected notification sound
    playNotificationSound(user.notificationSound || 'chime');

    setTimeout(() => {
      setSoundTestActive(false);
    }, 500);
  };

  const requestBrowserPermission = () => {
    setIsPermissionRequested(true);
    setTimeout(() => {
      setIsPermissionRequested(false);
      alert('Browser notification permission simulation: Granted! ✅');
    }, 1000);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 pb-12">
      {/* ALERTS SCHEDULER PANEL */}
      <div className="xl:col-span-8 flex flex-col gap-6 bg-white border border-slate-900/5 rounded-[24px] p-6 shadow-xs">
        <div>
          <h2 className="font-display font-bold text-2xl tracking-tight text-slate-900 flex items-center gap-2">
            <Bell size={20} className="text-amber-500" />
            <span>Alert Preferences</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">Configure when and how you want to be notified before every competitive programming contest starts.</p>
        </div>

        {/* Frequencies checkbox list */}
        <div className="border-t border-slate-100 pt-5">
          <h4 className="text-xs font-bold text-slate-800 tracking-tight uppercase font-mono block mb-4">Notification Frequency</h4>
          <div className="flex flex-col gap-3.5">
            {[
              { id: 'min15', title: '15 Minutes Before', desc: 'Highly recommended for quick setups, boilerplate check, and Fast I/O readying.', state: offsets.min15 },
              { id: 'hour1', title: '1 Hour Before', desc: 'Perfect to wrap up rest, prepare food, and do custom cheatsheets reviews.', state: offsets.hour1 },
              { id: 'day1', title: '24 Hours Before', desc: 'Review the contest syllabus, check registration parameters, and set expectations.', state: offsets.day1 },
            ].map((freq) => (
              <label key={freq.id} className="flex items-start gap-3.5 p-3.5 bg-[#FAFBFD] border border-slate-50 rounded-2xl cursor-pointer hover:bg-slate-50 transition-colors">
                <input 
                  type="checkbox"
                  checked={freq.state}
                  onChange={() => setOffsets(prev => ({ ...prev, [freq.id]: !prev[freq.id] }))}
                  className="rounded border-slate-200 text-indigo-600 focus:ring-indigo-500 mt-0.5"
                />
                <div>
                  <span className="text-xs font-bold text-slate-800 block">{freq.title}</span>
                  <span className="text-[11px] text-slate-500 block mt-0.5">{freq.desc}</span>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Delivery Channels */}
        <div className="border-t border-slate-100 pt-5">
          <h4 className="text-xs font-bold text-slate-800 tracking-tight uppercase font-mono block mb-4">Delivery Channels</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { id: 'browser', title: 'In-App & Browser', desc: 'Desktop toast alerts', premium: false, icon: '🖥️' },
              { id: 'email', title: 'Email Alerts', desc: 'Direct digest letters', premium: false, icon: '✉️' },
              { id: 'sms', title: 'SMS Message Sync', desc: 'Direct phone text logs', premium: true, icon: '📱' },
              { id: 'discord', title: 'Discord Webhooks', desc: 'Instant server updates', premium: true, icon: '👾' },
            ].map((chan) => {
              const isBlocked = chan.premium && !proPlan;
              return (
                <div 
                  key={chan.id} 
                  className={`p-4 bg-[#FAFBFD] border border-slate-50 rounded-2xl flex justify-between items-center relative ${
                    isBlocked ? 'opacity-65' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl shrink-0">{chan.icon}</span>
                    <div>
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <span>{chan.title}</span>
                        {chan.premium && (
                          <span className="text-[8px] bg-brand-lime text-black font-semibold uppercase px-1.5 py-0.5 rounded-full font-mono">
                            PRO
                          </span>
                        )}
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">{chan.desc}</span>
                    </div>
                  </div>

                  {isBlocked ? (
                    <button
                      onClick={onUpgradePro}
                      className="px-2.5 py-1.5 bg-slate-200 text-slate-600 font-semibold text-[10px] rounded-lg hover:bg-slate-300 transition-colors"
                    >
                      Unlock
                    </button>
                  ) : (
                    <input 
                      type="checkbox"
                      checked={channels[chan.id as keyof typeof channels]}
                      onChange={() => setChannels(prev => ({ ...prev, [chan.id]: !prev[chan.id as keyof typeof channels] }))}
                      className="rounded border-slate-200 text-indigo-600 focus:ring-indigo-500"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: PERMISSIONS REQUESTS, SOUND AUDITS */}
      <div className="xl:col-span-4 flex flex-col gap-6">
        
        {/* Browser permission requests */}
        <div className="bg-white rounded-[24px] border border-slate-900/5 p-6 shadow-xs">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest block mb-1">System Permissions</span>
          <h4 className="font-display font-bold text-base text-slate-800 mb-4">Browser Alerts</h4>
          
          <p className="text-xs text-slate-500 leading-relaxed mb-5">
            In order to send you precise audio reminders and workspace popups, ContestPulse requires standard browser permission triggers.
          </p>

          <button 
            onClick={requestBrowserPermission}
            disabled={isPermissionRequested}
            className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-700 text-white font-display font-semibold text-xs rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
          >
            {isPermissionRequested ? (
              <>
                <RefreshCw size={13} className="animate-spin" />
                <span>Requesting...</span>
              </>
            ) : (
              <>
                <Smartphone size={13} />
                <span>Request Permission</span>
              </>
            )}
          </button>
        </div>

        {/* Chime Sound Test */}
        <div className="bg-white rounded-[24px] border border-slate-900/5 p-6 shadow-xs">
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest block mb-1">Sound Audit</span>
          <h4 className="font-display font-bold text-base text-slate-800 mb-4">Audible Alert Test</h4>

          <p className="text-xs text-slate-500 leading-relaxed mb-5">
            Test the acoustic CP signal chimes to ensure your system speakers and volumes are balanced.
          </p>

          <button 
            onClick={handleTestSound}
            className="w-full py-2.5 bg-brand-lime hover:bg-brand-lime/90 text-black font-display font-semibold text-xs rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5"
          >
            <Volume2 size={13} className={soundTestActive ? "animate-bounce" : ""} />
            <span>Test CP Chime</span>
          </button>
        </div>

        {/* Security / Safety indicator */}
        <div className="bg-slate-50/50 p-5 rounded-[24px] border border-slate-100 flex items-start gap-3">
          <ShieldAlert className="text-indigo-600 shrink-0 mt-0.5" size={16} />
          <div>
            <h5 className="text-xs font-semibold text-slate-800 leading-tight">No spam promise</h5>
            <p className="text-[10px] text-slate-500 leading-normal mt-1">We respect your focus. Real-time alerts only fire on registered and bookmarked contests.</p>
          </div>
        </div>

      </div>
    </div>
  );
}
