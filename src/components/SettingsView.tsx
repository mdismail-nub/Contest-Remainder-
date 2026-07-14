import React, { useState } from 'react';
import { Settings, User, Mail, Globe, Sparkles, Check, Save, ShieldCheck, Heart, Volume2, Play, Music } from 'lucide-react';
import { UserProfile } from '../types';
import { SOUND_LIBRARY, playNotificationSound } from '../utils/audio';

interface SettingsViewProps {
  user: UserProfile;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
}

export default function SettingsView({ user, onUpdateProfile }: SettingsViewProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [timezone, setTimezone] = useState(user.timezone);
  const [selectedSound, setSelectedSound] = useState(user.notificationSound || 'chime');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Handles state
  const [cf, setCf] = useState(user.handle_cf);
  const [atcoder, setAtcoder] = useState(user.handle_atcoder);
  const [codechef, setCodechef] = useState(user.handle_codechef);
  const [leetcode, setLeetcode] = useState(user.handle_leetcode);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name,
      email,
      timezone,
      handle_cf: cf,
      handle_atcoder: atcoder,
      handle_codechef: codechef,
      handle_leetcode: leetcode,
      notificationSound: selectedSound,
    });
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 2500);
  };

  const toggleProSimulator = () => {
    onUpdateProfile({
      proPlan: !user.proPlan
    });
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-12 gap-6 pb-12">
      {/* LEFT FORM FOR USER METADATA */}
      <div className="xl:col-span-8 flex flex-col gap-6 bg-white border border-slate-900/5 rounded-[24px] p-6 shadow-xs">
        <div>
          <h2 className="font-display font-bold text-2xl tracking-tight text-slate-900 flex items-center gap-2">
            <Settings size={20} className="text-slate-800" />
            <span>Profile Settings</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">Configure your personal information, competitive platform handles, and timezone defaults.</p>
        </div>

        {/* Basic credentials */}
        <div className="border-t border-slate-100 pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">Your Name</label>
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-[#FAFBFD] border border-slate-100 rounded-xl focus-within:border-slate-200">
              <User size={14} className="text-slate-400 shrink-0" />
              <input 
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none w-full"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">Email Address</label>
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-[#FAFBFD] border border-slate-100 rounded-xl focus-within:border-slate-200">
              <Mail size={14} className="text-slate-400 shrink-0" />
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none w-full"
                required
              />
            </div>
          </div>
        </div>

        {/* Timezone parameters */}
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1.5">Preferred Timezone (GMTOffset)</label>
            <div className="flex items-center gap-2.5 px-3.5 py-2.5 bg-[#FAFBFD] border border-slate-100 rounded-xl focus-within:border-slate-200 max-w-sm">
              <Globe size={14} className="text-slate-400 shrink-0" />
              <select
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                className="bg-transparent text-xs text-slate-700 focus:outline-none w-full"
              >
                <option value="Asia/Dhaka">Asia/Dhaka (GMT+6)</option>
                <option value="Asia/Kolkata">Asia/Kolkata (GMT+5:30)</option>
                <option value="UTC">UTC (GMT+0)</option>
                <option value="America/New_York">America/New_York (GMT-4)</option>
                <option value="Europe/London">Europe/London (GMT+1)</option>
                <option value="Asia/Tokyo">Asia/Tokyo (GMT+9)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Curated Notification Sound Library */}
        <div className="border-t border-slate-100 pt-5">
          <h4 className="text-xs font-bold text-slate-800 tracking-tight uppercase font-mono block mb-1">
            Upcoming Contest Alert Sound
          </h4>
          <p className="text-[11px] text-slate-500 mb-4">
            Select and test your preferred acoustic sound alert for upcoming contest start times and system reminders.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {SOUND_LIBRARY.map((sound) => {
              const isSelected = selectedSound === sound.id;
              return (
                <div
                  key={sound.id}
                  onClick={() => {
                    setSelectedSound(sound.id);
                    playNotificationSound(sound.id);
                  }}
                  className={`p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-brand-lime/10 border-brand-lime shadow-[0_4px_20px_rgba(217,255,63,0.15)]'
                      : 'bg-[#FAFBFD] border-slate-100 hover:border-slate-200 hover:bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      isSelected ? 'bg-brand-lime text-black' : 'bg-slate-100 text-slate-500'
                    }`}>
                      <Music size={14} className={isSelected ? 'animate-pulse' : ''} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-slate-800 block truncate">{sound.name}</span>
                      <span className="text-[10px] text-slate-400 block truncate mt-0.5">{sound.description}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedSound(sound.id);
                      playNotificationSound(sound.id);
                    }}
                    className={`p-2 rounded-xl transition-all shrink-0 ${
                      isSelected
                        ? 'bg-slate-900 text-white hover:scale-105 active:scale-95'
                        : 'bg-white border border-slate-200 text-slate-500 hover:text-slate-800 hover:border-slate-300'
                    }`}
                    title={`Play ${sound.name}`}
                  >
                    <Play size={11} fill={isSelected ? 'currentColor' : 'none'} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Linked Accounts */}
        <div className="border-t border-slate-100 pt-5">
          <h4 className="text-xs font-bold text-slate-800 tracking-tight uppercase font-mono block mb-4">Linked CP Handles</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { id: 'cf', label: 'Codeforces Handle', val: cf, setter: setCf, placeholder: 'ismail_cp' },
              { id: 'atc', label: 'AtCoder Handle', val: atcoder, setter: setAtcoder, placeholder: 'ismail_atc' },
              { id: 'chef', label: 'CodeChef Handle', val: codechef, setter: setCodechef, placeholder: 'ismail_chef' },
              { id: 'lc', label: 'LeetCode Handle', val: leetcode, setter: setLeetcode, placeholder: 'ismail_lc' },
            ].map((handle) => (
              <div key={handle.id}>
                <label className="text-xs font-semibold text-slate-600 block mb-1.5">{handle.label}</label>
                <input 
                  type="text"
                  value={handle.val}
                  onChange={(e) => handle.setter(e.target.value)}
                  placeholder={handle.placeholder}
                  className="w-full bg-[#FAFBFD] border border-slate-100 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 placeholder:text-slate-300 focus:outline-none focus:border-slate-200"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Action Button Row */}
        <div className="border-t border-slate-100 pt-5 flex items-center justify-between gap-4">
          {saveSuccess ? (
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600 animate-pulse">
              <Check size={14} />
              <span>Settings updated successfully!</span>
            </div>
          ) : (
            <span className="text-[10px] text-slate-400 font-mono">Last modified: Today, {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          )}

          <button
            type="submit"
            className="px-6 py-2.5 bg-brand-lime hover:bg-brand-lime/90 text-black font-display font-semibold text-xs rounded-xl shadow-xs hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Save size={13} />
            <span>Save Settings</span>
          </button>
        </div>

      </div>

      {/* RIGHT COLUMN: PRO BILLING PLANS SIMULATOR */}
      <div className="xl:col-span-4 flex flex-col gap-6">
        
        {/* Pro membership container */}
        <div className="bg-white rounded-[24px] border border-slate-900/5 p-6 shadow-xs relative overflow-hidden">
          <div className="absolute top-[-25px] right-[-25px] w-20 h-20 bg-brand-lime/10 blur-xl rounded-full" />
          
          <span className="text-[9px] font-semibold text-indigo-600 uppercase tracking-widest block mb-1">Billing Overview</span>
          <h4 className="font-display font-bold text-base text-slate-800 mb-4">Competitor Status</h4>

          <div className="p-4 bg-[#FAFBFD] border border-slate-50 rounded-2xl flex items-center justify-between mb-5">
            <div>
              <span className="text-[10px] text-slate-400 block font-medium">Subscription Plan</span>
              <span className="text-sm font-bold text-slate-800 block mt-0.5">
                {user.proPlan ? 'Competitor Pro' : 'Free Standard'}
              </span>
            </div>
            <span className={`px-2.5 py-1 text-[9px] font-bold uppercase rounded-full ${
              user.proPlan 
                ? 'bg-brand-lime text-black shadow-2xs' 
                : 'bg-slate-100 text-slate-500'
            }`}>
              {user.proPlan ? 'PRO PLAN' : 'FREE'}
            </span>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed mb-6">
            {user.proPlan 
              ? 'You have complete access to real-time SMS webhook logs, weekly CP analytics sheets, and custom notification offsets.' 
              : 'Unlock advanced analytics, real-time sync with calendar webhooks, custom reminders offsets, and weak spot analysis.'}
          </p>

          <button 
            type="button"
            onClick={toggleProSimulator}
            className={`w-full py-2.5 font-display font-semibold text-xs rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer ${
              user.proPlan 
                ? 'bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600' 
                : 'bg-brand-lime hover:bg-brand-lime/90 text-black'
            }`}
          >
            <Sparkles size={13} className={user.proPlan ? "" : "animate-pulse"} />
            <span>{user.proPlan ? 'Simulate Cancel Pro' : 'Unlock Competitor Pro'}</span>
          </button>
        </div>

        {/* Security checklist */}
        <div className="bg-slate-50/50 p-5 rounded-[24px] border border-slate-100">
          <h5 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 mb-3">
            <ShieldCheck size={14} className="text-emerald-500" />
            <span>Platform Security</span>
          </h5>
          <ul className="space-y-2.5">
            {['No password logins required', 'Privacy-compliant API proxies', 'No writing capabilities on synced platforms', '256-bit credentials encryption'].map((item, idx) => (
              <li key={idx} className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
                <span className="text-emerald-500">✓</span> {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Credits */}
        <div className="text-center py-4 flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono">
            <span>Made with</span>
            <Heart size={9} fill="currentColor" className="text-rose-500" />
            <span>for competitive coders</span>
          </div>
        </div>

      </div>
    </form>
  );
}
