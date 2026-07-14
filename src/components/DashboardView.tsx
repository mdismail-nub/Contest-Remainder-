import React, { useState, useEffect } from 'react';
import { Bell, BellOff, ChevronRight, Bookmark, Award, Clock, ArrowRight, Flame, TrendingUp } from 'lucide-react';
import { Contest, UserProfile } from '../types';
import { PLATFORMS } from '../data';

interface DashboardViewProps {
  contests: Contest[];
  user: UserProfile;
  onSelectContest: (contest: Contest) => void;
  onToggleBookmark: (contestId: string) => void;
  onToggleReminder: (contestId: string) => void;
  onToggleRegister: (contestId: string) => void;
  onNavigateToTab: (tab: string) => void;
}

export default function DashboardView({
  contests,
  user,
  onSelectContest,
  onToggleBookmark,
  onToggleReminder,
  onToggleRegister,
  onNavigateToTab
}: DashboardViewProps) {
  // Find the closest future contest (next contest)
  const futureContests = contests
    .filter(c => new Date(c.startTime).getTime() > Date.now())
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  
  const nextContest = futureContests[0] || contests[0];

  // Live countdown state for Next Contest
  const [timeLeft, setTimeLeft] = useState({ hours: '00', minutes: '00', seconds: '00' });

  useEffect(() => {
    if (!nextContest) return;

    const timer = setInterval(() => {
      const difference = new Date(nextContest.startTime).getTime() - Date.now();
      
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
  }, [nextContest]);

  // Handle formatted date for display
  const formatContestTime = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getDayLabel = (dateStr: string) => {
    const d = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    if (d.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (d.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  // Stats calculation
  const liveNowCount = contests.filter(c => {
    const start = new Date(c.startTime).getTime();
    const end = start + (c.durationSeconds * 1000);
    const now = Date.now();
    return now >= start && now <= end;
  }).length;

  const upcomingCount = contests.filter(c => new Date(c.startTime).getTime() > Date.now()).length;
  const registeredCount = contests.filter(c => c.registered).length;
  const remindersCount = contests.filter(c => c.reminderActive).length;

  // Render mini monthly calendar for the active month
  const renderMiniCalendar = () => {
    const now = new Date();
    const currentMonthLabel = now.toLocaleDateString([], { month: 'long', year: 'numeric' });
    
    // Days in current month
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    const startDayOfWeek = (startOfMonth.getDay() + 6) % 7; // shift so Mon = 0
    const totalDays = endOfMonth.getDate();
    
    const daysArray = [];
    
    // Fill previous month padding
    for (let i = 0; i < startDayOfWeek; i++) {
      daysArray.push({ day: '', isCurrent: false });
    }
    
    // Fill current month days
    for (let i = 1; i <= totalDays; i++) {
      daysArray.push({ day: i, isCurrent: true, date: new Date(now.getFullYear(), now.getMonth(), i) });
    }

    return (
      <div className="bg-white p-5 sm:p-6 rounded-[24px] border border-slate-900/5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-bold text-slate-800">{currentMonthLabel}</span>
          <div className="flex gap-1.5">
            <button className="p-1 rounded-lg hover:bg-slate-50 border border-slate-100 text-slate-400">
              ‹
            </button>
            <button className="p-1 rounded-lg hover:bg-slate-50 border border-slate-100 text-slate-400">
              ›
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-y-2 text-center text-[10px] font-medium text-slate-400 mb-2">
          <span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span>
        </div>

        <div className="grid grid-cols-7 gap-y-2 text-center text-xs">
          {daysArray.map((cell, idx) => {
            const isToday = cell.isCurrent && cell.day === now.getDate();
            // Check if there are contests scheduled on this day
            const hasContests = cell.isCurrent && contests.some(c => {
              const cDate = new Date(c.startTime);
              return cDate.getFullYear() === cell.date?.getFullYear() &&
                     cDate.getMonth() === cell.date?.getMonth() &&
                     cDate.getDate() === cell.day;
            });

            // Get scheduled platforms on this day
            const scheduledPlatforms = cell.isCurrent ? contests.filter(c => {
              const cDate = new Date(c.startTime);
              return cDate.getFullYear() === cell.date?.getFullYear() &&
                     cDate.getMonth() === cell.date?.getMonth() &&
                     cDate.getDate() === cell.day;
            }).map(c => c.platform) : [];

            const uniquePlatforms = Array.from(new Set(scheduledPlatforms)).slice(0, 3);

            return (
              <div key={idx} className="flex flex-col items-center justify-center h-8 relative">
                {cell.day ? (
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center font-semibold transition-all ${
                    isToday 
                      ? 'bg-blue-600 text-white shadow-xs scale-105' 
                      : 'text-slate-700 hover:bg-slate-50 cursor-pointer'
                  }`}>
                    {cell.day}
                  </div>
                ) : (
                  <span className="text-transparent">-</span>
                )}
                {/* Platform Dots */}
                {hasContests && (
                  <div className="flex gap-0.5 absolute bottom-0.5 justify-center">
                    {uniquePlatforms.map((plat, pIdx) => (
                      <span 
                        key={pIdx} 
                        className="w-1 h-1 rounded-full" 
                        style={{ backgroundColor: PLATFORMS[plat]?.color || '#8B5CF6' }}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-12">
      {/* LEFT COLUMN: GREETINGS, STATS, LIST OF CONTESTS */}
      <div className="lg:col-span-8 flex flex-col gap-6">
        
        {/* Greetings Panel */}
        <div>
          <h2 className="font-display font-bold text-3xl tracking-tight text-slate-900">
            Good morning, {user.name} 👋
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Here's what's happening with your contests today.
          </p>
        </div>

        {/* Dynamic Statistics Panel */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[
            { label: 'Upcoming Contests', value: upcomingCount, desc: 'Next 7 days', icon: '📅', color: 'text-blue-600', bg: 'bg-blue-50/40' },
            { label: 'Live Now', value: liveNowCount, desc: 'Happening now', icon: '🟢', color: 'text-rose-500', bg: 'bg-rose-50/40' },
            { label: 'Registered', value: registeredCount, desc: "You're in", icon: '✅', color: 'text-emerald-600', bg: 'bg-emerald-50/40' },
            { label: 'Reminders Set', value: remindersCount, desc: 'Active notifications', icon: '🔔', color: 'text-amber-500', bg: 'bg-amber-50/40' },
          ].map((stat, i) => (
            <div key={i} className={`p-5 sm:p-6 rounded-[24px] bg-white border border-slate-900/5 shadow-xs flex flex-col justify-between h-32 hover:scale-[1.01] transition-transform duration-200`}>
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{stat.label}</span>
                <span className="text-lg">{stat.icon}</span>
              </div>
              <div>
                <span className={`text-3xl font-bold font-display ${stat.color}`}>{stat.value}</span>
                <span className="text-xs text-slate-400 block mt-1">{stat.desc}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Contests Row Container */}
        <div className="bg-white rounded-[24px] border border-slate-900/5 p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display font-bold text-xl text-slate-900">Upcoming Contests</h3>
            <button 
              onClick={() => onNavigateToTab('calendar')}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer hover:underline"
            >
              View Calendar <ChevronRight size={14} />
            </button>
          </div>

          <div className="flex flex-col gap-3.5">
            {futureContests.slice(0, 5).map((contest) => {
              const config = PLATFORMS[contest.platform] || PLATFORMS.others;
              return (
                <div 
                  key={contest.id}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4.5 bg-white border border-slate-50 rounded-[20px] hover:bg-[#FAFBFD] hover:border-slate-100 transition-all duration-300"
                >
                  <div className="flex items-center gap-4">
                    {/* Platform Emblem */}
                    <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 shadow-sm flex items-center justify-center font-bold text-lg group-hover:scale-105 transition-transform duration-300">
                      {config.logo}
                    </div>
                    {/* Title and duration */}
                    <div>
                      <h4 className="text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                        {contest.title}
                      </h4>
                      <div className="flex items-center gap-3 mt-1 text-slate-400 text-xs">
                        <span className="capitalize">{config.name}</span>
                        <span>•</span>
                        <span className="font-mono">{Math.floor(contest.durationSeconds / 3600)} hrs {Math.floor((contest.durationSeconds % 3600) / 60) > 0 ? `${Math.floor((contest.durationSeconds % 3600) / 60)} mins` : ''}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right side controls */}
                  <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 border-slate-50 pt-3 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <span className="text-xs font-bold text-slate-800 block">
                        {getDayLabel(contest.startTime)} at {formatContestTime(contest.startTime)}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 mt-0.5 block">
                        UTC+6
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* Platform tag indicator */}
                      {contest.tag && (
                        <span className={`text-[10px] font-mono font-semibold px-2.5 py-1 rounded-full ${config.textClass} ${config.bgClass}`}>
                          {contest.tag}
                        </span>
                      )}

                      {/* Reminder icon */}
                      <button 
                        onClick={() => onToggleReminder(contest.id)}
                        className={`p-2 rounded-xl border transition-all ${
                          contest.reminderActive 
                            ? 'bg-amber-50 border-amber-100 text-amber-500' 
                            : 'bg-white border-slate-100 text-slate-400 hover:text-slate-800 hover:border-slate-200'
                        }`}
                        title={contest.reminderActive ? "Cancel reminder" : "Set reminder"}
                      >
                        {contest.reminderActive ? <Bell size={14} fill="currentColor" /> : <BellOff size={14} />}
                      </button>

                      {/* Bookmark icon */}
                      <button 
                        onClick={() => onToggleBookmark(contest.id)}
                        className={`p-2 rounded-xl border transition-all ${
                          contest.bookmarked 
                            ? 'bg-rose-50 border-rose-100 text-rose-500' 
                            : 'bg-white border-slate-100 text-slate-400 hover:text-slate-800 hover:border-slate-200'
                        }`}
                        title={contest.bookmarked ? "Bookmarked" : "Bookmark contest"}
                      >
                        <Bookmark size={14} fill={contest.bookmarked ? "currentColor" : "none"} />
                      </button>

                      {/* Arrow link button */}
                      <button 
                        onClick={() => onSelectContest(contest)}
                        className="p-2 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-100 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
                        title="View Details"
                      >
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-5 border-t border-slate-50 flex justify-center">
            <button 
              onClick={() => onNavigateToTab('upcoming')}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1"
            >
              View All Contests <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {/* Bottom Banner */}
        <div className="bg-[#FAFBFD] p-5 sm:p-6 rounded-[24px] border border-slate-900/5 relative overflow-hidden flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="absolute top-[-40px] right-[-40px] w-36 h-36 bg-brand-lime/10 blur-2xl rounded-full" />
          <div className="flex items-center gap-4.5">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center text-xl shadow-xs shrink-0">
              🔔
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800">Never miss a contest again!</h4>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">Set smart reminders and get notified 15m, 1h, or 24h before every contest.</p>
            </div>
          </div>
          <button 
            onClick={() => onNavigateToTab('reminders')}
            className="px-5 py-2.5 bg-brand-lime text-black font-display font-semibold text-xs rounded-xl shadow-xs hover:shadow-[0_4px_12px_rgba(217,255,63,0.2)] hover:scale-[1.02] transition-all cursor-pointer flex items-center justify-center gap-1"
          >
            Manage Reminders <ArrowRight size={13} />
          </button>
        </div>
      </div>

      {/* RIGHT COLUMN: COUNTDOWN TIMER, MINI CALENDAR, DAILY STREAK */}
      <div className="lg:col-span-4 flex flex-col gap-6">
        
        {/* Next Contest Card */}
        <div className="bg-white rounded-[24px] border border-slate-900/5 p-5 sm:p-6 shadow-xs relative overflow-hidden">
          <span className="text-[10px] font-semibold text-indigo-600 uppercase tracking-widest block mb-1">Next Contest</span>
          
          <div className="flex items-center gap-2 mb-3">
            <span className="text-lg">📊</span>
            <span className="text-xs font-semibold text-slate-500 capitalize">{nextContest?.platform}</span>
          </div>

          <h3 className="font-display font-bold text-lg text-slate-900 mb-6 leading-snug line-clamp-2">
            {nextContest?.title}
          </h3>

          {/* Countdown timer numbers */}
          <div className="grid grid-cols-3 gap-3 text-center mb-6">
            {[
              { val: timeLeft.hours, label: 'Hours' },
              { val: timeLeft.minutes, label: 'Minutes' },
              { val: timeLeft.seconds, label: 'Seconds' },
            ].map((unit, uIdx) => (
              <div key={uIdx} className="bg-slate-50/50 rounded-2xl p-3 border border-slate-50">
                <span className="font-display font-bold text-2xl text-slate-800 tracking-tight">{unit.val}</span>
                <span className="text-[9px] text-slate-400 uppercase tracking-wider block mt-1">{unit.label}</span>
              </div>
            ))}
          </div>

          <p className="text-xs text-slate-500 mb-5 leading-relaxed">
            Starts in {getDayLabel(nextContest?.startTime)} at {formatContestTime(nextContest?.startTime)} ({user.timezone})
          </p>

          <button 
            onClick={() => onSelectContest(nextContest)}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-display font-semibold text-xs rounded-xl transition-all shadow-sm flex items-center justify-center gap-1"
          >
            View Details <ArrowRight size={13} />
          </button>
        </div>

        {/* Mini Calendar Widget */}
        {renderMiniCalendar()}

        {/* Daily Streak Card with animated climb SVG */}
        <div className="bg-white rounded-[24px] border border-slate-900/5 p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <TrendingUp size={14} className="text-emerald-500" />
              <span>Solve Streak</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400">Keep it up! 🔥</span>
          </div>

          <div className="flex items-baseline gap-2 mb-6">
            <span className="text-4xl font-display font-bold text-slate-900">{user.streakDays} Days</span>
            <span className="text-xs text-slate-500 font-medium">weekly record</span>
          </div>

          {/* SVG Custom Curved Interactive Trend Line */}
          <div className="w-full h-24 mb-2">
            <svg viewBox="0 0 300 80" className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="streakGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D9FF3F" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#D9FF3F" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              {/* Fill area underneath the path */}
              <path 
                d="M 10 70 Q 55 60 100 45 T 190 25 T 290 10 L 290 70 Z" 
                fill="url(#streakGradient)" 
              />
              {/* Trend curve line */}
              <path 
                d="M 10 70 Q 55 60 100 45 T 190 25 T 290 10" 
                fill="none" 
                stroke="#10B981" 
                strokeWidth="3" 
                strokeLinecap="round" 
              />
              {/* Nodes (Dots) representing days of the week */}
              {[
                { x: 10, y: 70, val: 0 },
                { x: 55, y: 60, val: 1 },
                { x: 100, y: 45, val: 3 },
                { x: 145, y: 35, val: 4 },
                { x: 190, y: 25, val: 5 },
                { x: 245, y: 18, val: 6 },
                { x: 290, y: 10, val: 7 },
              ].map((dot, dIdx) => (
                <g key={dIdx} className="group cursor-pointer">
                  <circle 
                    cx={dot.x} 
                    cy={dot.y} 
                    r="4" 
                    fill="#10B981" 
                    stroke="#ffffff" 
                    strokeWidth="2" 
                    className="hover:r-6 transition-all duration-200"
                  />
                </g>
              ))}
            </svg>
          </div>

          <div className="grid grid-cols-7 text-center text-[10px] text-slate-400 font-mono mt-2">
            <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>
          </div>
        </div>

      </div>
    </div>
  );
}
