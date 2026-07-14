import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, ExternalLink, Bookmark, Bell, BellOff, CheckCircle2, FileText, Download } from 'lucide-react';
import { Contest, PlatformConfig, Note } from '../types';
import { PLATFORMS } from '../data';
import { downloadICS } from '../utils/ics';

interface ContestDetailModalProps {
  contest: Contest | null;
  onClose: () => void;
  onToggleBookmark: (id: string) => void;
  onToggleReminder: (id: string) => void;
  onToggleRegister: (id: string) => void;
  associatedNotes: Note[];
  onOpenNotesTab: () => void;
}

export default function ContestDetailModal({
  contest,
  onClose,
  onToggleBookmark,
  onToggleReminder,
  onToggleRegister,
  associatedNotes,
  onOpenNotesTab
}: ContestDetailModalProps) {
  const [timeLeft, setTimeLeft] = useState({ hours: '00', minutes: '00', seconds: '00' });

  useEffect(() => {
    if (!contest) return;

    const timer = setInterval(() => {
      const difference = new Date(contest.startTime).getTime() - Date.now();
      
      if (difference <= 0) {
        setTimeLeft({ hours: '00', minutes: '00', seconds: '00' });
        clearInterval(timer);
        return;
      }

      const totalSeconds = Math.floor(difference / 1000);
      const hrs = Math.floor(totalSeconds / 3600);
      const mins = Math.floor((totalSeconds % 3600) / 60);
      const secs = totalSeconds % 60;

      setTimeLeft({
        hours: hrs.toString().padStart(2, '0'),
        minutes: mins.toString().padStart(2, '0'),
        seconds: secs.toString().padStart(2, '0'),
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [contest]);

  if (!contest) return null;

  const config = PLATFORMS[contest.platform] || PLATFORMS.others;
  const startTime = new Date(contest.startTime);
  const endTime = new Date(startTime.getTime() + (contest.durationSeconds * 1000));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Dark blur background backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" 
        onClick={onClose} 
      />

      {/* Glassmorphic Modal Box */}
      <div className="relative w-full max-w-xl bg-white border border-slate-900/5 rounded-[32px] p-6 sm:p-8 shadow-[0_30px_100px_rgba(15,23,42,0.15)] z-10 overflow-hidden max-h-[calc(100vh-40px)] overflow-y-auto">
        {/* Soft yellow and blue background decor blobs */}
        <div className="absolute top-[-40px] right-[-40px] w-36 h-36 bg-brand-lime/10 blur-3xl pointer-events-none rounded-full" />
        <div className="absolute bottom-[-40px] left-[-40px] w-40 h-40 bg-blue-500/10 blur-3xl pointer-events-none rounded-full" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-5 mb-5 relative">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{config.logo}</span>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block capitalize">{config.name} Platform</span>
              <span className="text-xs font-bold text-slate-800 font-mono mt-0.5 block">Official Contest Details</span>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-slate-50 border border-slate-100 rounded-xl text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content body */}
        <div>
          <div className="flex items-start gap-2 mb-4">
            <h3 className="font-display font-bold text-xl sm:text-2xl text-slate-900 leading-tight">
              {contest.title}
            </h3>
          </div>

          <div className="flex flex-wrap gap-2 mb-6">
            {contest.tag && (
              <span className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full ${config.bgClass} ${config.textClass}`}>
                {contest.tag}
              </span>
            )}
            {contest.registered && (
              <span className="text-[10px] font-mono font-bold px-2.5 py-1 bg-emerald-50 text-emerald-600 rounded-full">
                ✓ Registered
              </span>
            )}
            <span className="text-[10px] font-mono font-bold px-2.5 py-1 bg-slate-50 text-slate-500 rounded-full">
              ID: {contest.id}
            </span>
          </div>

          {/* Countdown timer if future */}
          {startTime.getTime() > Date.now() ? (
            <div className="bg-slate-50/70 border border-slate-100 rounded-2xl p-5 mb-6 text-center">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest block mb-2">Countdown to start</span>
              <div className="flex items-center justify-center gap-4">
                {[
                  { val: timeLeft.hours, label: 'hours' },
                  { val: ':', label: '' },
                  { val: timeLeft.minutes, label: 'minutes' },
                  { val: ':', label: '' },
                  { val: timeLeft.seconds, label: 'seconds' },
                ].map((tUnit, idx) => (
                  <div key={idx} className="flex flex-col items-center">
                    <span className="font-display font-bold text-2xl text-slate-800 tracking-tight">{tUnit.val}</span>
                    <span className="text-[9px] text-slate-400 uppercase tracking-wider mt-0.5">{tUnit.label}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-rose-50/40 border border-rose-50/50 rounded-2xl p-4 mb-6 text-center text-xs font-semibold text-rose-500">
              🟢 Contest has already started or is completed.
            </div>
          )}

          {/* Schedule specifics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 bg-[#FAFBFD] p-5 rounded-2xl border border-slate-50">
            <div className="flex gap-3">
              <Calendar size={16} className="text-slate-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] text-slate-400 font-mono block">Timeline</span>
                <span className="text-xs font-bold text-slate-700 block mt-1">
                  Start: {startTime.toLocaleDateString()} at {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span className="text-xs font-semibold text-slate-500 block mt-0.5">
                  End: {endTime.toLocaleDateString()} at {endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <Clock size={16} className="text-slate-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] text-slate-400 font-mono block">Duration & Offset</span>
                <span className="text-xs font-bold text-slate-700 block mt-1">
                  {Math.floor(contest.durationSeconds / 3600)} hours {Math.floor((contest.durationSeconds % 3600) / 60) > 0 ? `${Math.floor((contest.durationSeconds % 3600) / 60)} mins` : ''}
                </span>
                <span className="text-[10px] text-slate-400 block mt-0.5">
                  Timezone: Asia/Dhaka (GMT+6)
                </span>
              </div>
            </div>
          </div>

          {/* Associated Preparation Notes Segment */}
          {associatedNotes.length > 0 && (
            <div className="mb-6 border border-indigo-100 bg-indigo-50/30 rounded-2xl p-4.5">
              <div className="flex items-center justify-between mb-2">
                <h5 className="text-xs font-bold text-indigo-800 flex items-center gap-1.5">
                  <FileText size={14} />
                  <span>Linked Preparation Sheet</span>
                </h5>
                <button 
                  onClick={onOpenNotesTab}
                  className="text-[10px] font-semibold text-indigo-600 hover:underline cursor-pointer"
                >
                  Open Editor
                </button>
              </div>
              <p className="text-xs font-bold text-slate-700">{associatedNotes[0].title}</p>
              <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                {associatedNotes[0].content}
              </p>
            </div>
          )}

          {/* Action Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6 pt-5 border-t border-slate-100">
            <button
              onClick={() => onToggleRegister(contest.id)}
              className={`w-full py-3 rounded-xl font-display font-bold text-xs transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer ${
                contest.registered
                  ? 'bg-emerald-50 border border-emerald-100 text-emerald-600'
                  : 'bg-brand-lime text-black hover:scale-[1.01]'
              }`}
            >
              {contest.registered ? (
                <>
                  <CheckCircle2 size={14} />
                  <span>Cancel Registration</span>
                </>
              ) : (
                <span>Simulate Register</span>
              )}
            </button>

            <div className="flex gap-2">
              <button
                onClick={() => onToggleReminder(contest.id)}
                className={`flex-1 py-3 rounded-xl font-display font-semibold text-xs border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  contest.reminderActive
                    ? 'bg-amber-50 border-amber-100 text-amber-500'
                    : 'bg-white border-slate-150 text-slate-600 hover:bg-slate-50'
                }`}
                title={contest.reminderActive ? "Cancel reminder alert" : "Set alert notification"}
              >
                {contest.reminderActive ? <BellOff size={14} /> : <Bell size={14} />}
                <span>Alert</span>
              </button>

              <button
                onClick={() => onToggleBookmark(contest.id)}
                className={`flex-1 py-3 rounded-xl font-display font-semibold text-xs border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  contest.bookmarked
                    ? 'bg-rose-50 border-rose-100 text-rose-500'
                    : 'bg-white border-slate-150 text-slate-600 hover:bg-slate-50'
                }`}
                title="Star bookmark"
              >
                <Bookmark size={14} fill={contest.bookmarked ? "currentColor" : "none"} />
                <span>Bookmark</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mt-4">
            <a 
              href={contest.url}
              target="_blank"
              rel="noreferrer"
              className="flex-1 py-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-100 text-slate-700 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Visit Platform Register Page</span>
              <ExternalLink size={12} />
            </a>

            <button
              onClick={() => downloadICS([contest], `${contest.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`)}
              className="flex-1 py-2.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-150 text-indigo-700 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download size={13} />
              <span>Download ICS</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
