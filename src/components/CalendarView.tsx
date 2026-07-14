import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Filter, CalendarClock, Globe, Plus, Check, RefreshCw, Download, Calendar, ExternalLink, Trash2, AlertCircle, AlertTriangle } from 'lucide-react';
import { Contest, UserProfile, PlatformType } from '../types';
import { PLATFORMS } from '../data';
import { downloadICS } from '../utils/ics';
import { initAuth, googleSignIn, logout, getAccessToken, syncContestsToGoogleCalendar } from '../utils/google_calendar';
import { User } from 'firebase/auth';

interface CalendarViewProps {
  contests: Contest[];
  user: UserProfile;
  onSelectContest: (contest: Contest) => void;
  onUpdateTimezone: (tz: string) => void;
  onUpdateProfile?: (profile: Partial<UserProfile>) => void;
}

export default function CalendarView({ contests, user, onSelectContest, onUpdateTimezone, onUpdateProfile }: CalendarViewProps) {
  const [viewType, setViewType] = useState<'month' | 'week' | 'agenda'>('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activeFilters, setActiveFilters] = useState<Record<PlatformType, boolean>>({
    codeforces: true,
    atcoder: true,
    codechef: true,
    leetcode: true,
    toph: true,
    hackerrank: true,
    others: true,
  });
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [showExportDropdown, setShowExportDropdown] = useState(false);
  const [isChangingTz, setIsChangingTz] = useState(false);
  const [customTz, setCustomTz] = useState(user.timezone);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Google Calendar Integration states
  const [showGoogleSyncModal, setShowGoogleSyncModal] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncSuccessToast, setSyncSuccessToast] = useState(false);
  const [syncInterval, setSyncInterval] = useState(user.calendarSyncInterval || 'hourly');
  const [reminderOffset, setReminderOffset] = useState(user.calendarReminderOffset || '1h');
  const [enabledPlatforms, setEnabledPlatforms] = useState<Record<string, boolean>>(
    user.calendarPlatforms || {
      codeforces: true,
      leetcode: true,
      atcoder: true,
      codechef: true,
    }
  );

  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [isGoogleConnected, setIsGoogleConnected] = useState(false);
  const [errorDialog, setErrorDialog] = useState<{ title: string; message: string; isIframeWarning?: boolean } | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{ title: string; message: string; onConfirm: () => void } | null>(null);

  // Initialize Auth on component mount
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setIsGoogleConnected(true);
      },
      () => {
        setGoogleUser(null);
        setIsGoogleConnected(false);
      }
    );
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const exportDropdownRef = useRef<HTMLDivElement>(null);
  const filterDropdownRef = useRef<HTMLDivElement>(null);

  // Realtime clock update
  useEffect(() => {
    const clock = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(clock);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exportDropdownRef.current && !exportDropdownRef.current.contains(e.target as Node)) {
        setShowExportDropdown(false);
      }
      if (filterDropdownRef.current && !filterDropdownRef.current.contains(e.target as Node)) {
        setShowFilterDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatCurrentTime = () => {
    return currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const toggleFilter = (platform: PlatformType) => {
    setActiveFilters(prev => ({
      ...prev,
      [platform]: !prev[platform]
    }));
  };

  const handleTzSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateTimezone(customTz);
    setIsChangingTz(false);
  };

  // Get days in grid for the selected month
  const getMonthGridDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    const startDayOfWeek = (firstDayOfMonth.getDay() + 6) % 7; // shift so Mon = 0
    const totalDays = lastDayOfMonth.getDate();

    const days = [];

    // Previous month padding
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      days.push({
        day: prevMonthLastDay - i,
        isCurrentMonth: false,
        date: new Date(year, month - 1, prevMonthLastDay - i)
      });
    }

    // Active month days
    for (let i = 1; i <= totalDays; i++) {
      days.push({
        day: i,
        isCurrentMonth: true,
        date: new Date(year, month, i)
      });
    }

    // Next month padding to keep 6 rows in the grid (42 cells)
    const remainingCells = 42 - days.length;
    for (let i = 1; i <= remainingCells; i++) {
      days.push({
        day: i,
        isCurrentMonth: false,
        date: new Date(year, month + 1, i)
      });
    }

    return days;
  };

  const monthGridDays = getMonthGridDays();
  const monthLabel = currentDate.toLocaleDateString([], { month: 'long', year: 'numeric' });

  // Filter contests based on active filters
  const filteredContests = contests.filter(c => activeFilters[c.platform]);

  // Sync connections mock toggler
  const [syncStatus, setSyncStatus] = useState<Record<string, boolean>>({
    google: true,
    outlook: false,
    apple: false,
  });

  const toggleSync = async (provider: string) => {
    if (provider === 'google') {
      if (isGoogleConnected) {
        setConfirmDialog({
          title: "Disconnect Google Calendar?",
          message: "Are you sure you want to disconnect Google Calendar? Your synced contests will remain on your Google Calendar, but future registrations won't sync.",
          onConfirm: async () => {
            await logout();
            setIsGoogleConnected(false);
            setGoogleUser(null);
            setConfirmDialog(null);
          }
        });
      } else {
        try {
          const res = await googleSignIn();
          if (res) {
            setIsGoogleConnected(true);
            setGoogleUser(res.user);
            setShowGoogleSyncModal(true);
          }
        } catch (err: any) {
          console.error("Failed to connect Google Calendar:", err);
          const errMsg = err.message || String(err);
          if (errMsg.includes('popup-closed-by-user') || err.code === 'auth/popup-closed-by-user') {
            setErrorDialog({
              title: "Sign-In Blocked or Cancelled",
              message: "Google Sign-In popup was closed or blocked. Because this app is running in an iframe preview, browsers often block secure popups. Please click the 'Open in new tab' button at the top-right of your preview frame and try again!",
              isIframeWarning: true
            });
          } else {
            setErrorDialog({
              title: "Connection Failed",
              message: `Failed to connect Google Calendar: ${errMsg}`
            });
          }
        }
      }
      return;
    }
    setSyncStatus(prev => ({
      ...prev,
      [provider]: !prev[provider]
    }));
  };

  // Today's schedule preview
  const todaysContests = contests.filter(c => {
    const cDate = new Date(c.startTime);
    const today = new Date();
    return cDate.toDateString() === today.toDateString();
  });

  // Export handlers
  const handleExportThisMonth = () => {
    const monthIndex = currentDate.getMonth();
    const year = currentDate.getFullYear();
    const monthContests = filteredContests.filter(c => {
      const start = new Date(c.startTime);
      return start.getMonth() === monthIndex && start.getFullYear() === year;
    });
    
    downloadICS(monthContests, `contests-${currentDate.toLocaleString([], { month: 'short' })}-${year}.ics`);
    setShowExportDropdown(false);
  };

  const handleExportFiltered = () => {
    downloadICS(filteredContests, 'filtered-contests.ics');
    setShowExportDropdown(false);
  };

  const handleExportAll = () => {
    downloadICS(contests, 'all-upcoming-contests.ics');
    setShowExportDropdown(false);
  };

  // Google Calendar triggers
  const triggerManualSync = async () => {
    if (!isGoogleConnected) {
      setErrorDialog({
        title: "Google Calendar Not Connected",
        message: "Please connect your Google Calendar account first from the sync integration panel."
      });
      return;
    }

    const token = await getAccessToken();
    if (!token) {
      try {
        const res = await googleSignIn();
        if (!res) return;
      } catch (err: any) {
        console.error("Sign-in failed during manual sync:", err);
        const errMsg = err.message || String(err);
        if (errMsg.includes('popup-closed-by-user') || err.code === 'auth/popup-closed-by-user') {
          setErrorDialog({
            title: "Sign-In Blocked or Cancelled",
            message: "Authentication popup was closed or blocked. Because this app is running in an iframe preview, browsers often block secure popups. Please click the 'Open in new tab' button at the top-right of your preview frame and try again!",
            isIframeWarning: true
          });
        } else {
          setErrorDialog({
            title: "Authentication Required",
            message: `Could not authenticate with Google: ${errMsg}`
          });
        }
        return;
      }
    }

    const registeredContests = contests.filter(c => c.registered);
    if (registeredContests.length === 0) {
      setErrorDialog({
        title: "No Registered Contests",
        message: "You have no registered contests to sync. Go to Dashboard or Upcoming view to register for contests first!"
      });
      return;
    }

    setIsSyncing(true);
    try {
      const activeToken = (await getAccessToken()) || "";
      const result = await syncContestsToGoogleCalendar(registeredContests, activeToken);
      if (result.success) {
        setSyncSuccessToast(true);
        setTimeout(() => setSyncSuccessToast(false), 4000);
      } else {
        setErrorDialog({
          title: "Partial Sync Failure",
          message: `Synced ${result.syncedCount} contests, but some failed:\n${result.errors.join('\n')}`
        });
      }
    } catch (err: any) {
      console.error("Sync error:", err);
      setErrorDialog({
        title: "Sync Error",
        message: `Error syncing with Google Calendar: ${err.message || err}`
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleSaveSettings = () => {
    if (onUpdateProfile) {
      onUpdateProfile({
        calendarSyncInterval: syncInterval,
        calendarReminderOffset: reminderOffset,
        calendarPlatforms: enabledPlatforms
      });
    }
    setShowGoogleSyncModal(false);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 pb-12 relative">
      
      {/* Toast Alert */}
      {syncSuccessToast && (
        <div className="fixed bottom-6 right-6 z-[100] bg-slate-900 text-white px-5 py-3.5 rounded-2xl shadow-xl flex items-center gap-3 animate-bounce">
          <div className="w-5 h-5 rounded-full bg-brand-lime text-black flex items-center justify-center text-xs font-bold">✓</div>
          <div className="flex flex-col">
            <span className="text-xs font-bold font-sans">Synced Successfully</span>
            <span className="text-[10px] text-slate-400 font-sans">Google Calendar is fully up to date.</span>
          </div>
        </div>
      )}

      {/* MAIN CALENDAR GRID VIEW */}
      <div className="xl:col-span-9 flex flex-col gap-6 bg-white border border-slate-900/5 rounded-[24px] p-6 shadow-xs">
        
        {/* Calendar Header Panel */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-50 pb-5">
          <div className="flex items-center gap-3">
            <button 
              onClick={handleToday}
              className="px-4 py-2 bg-slate-50 border border-slate-100 text-xs font-semibold text-slate-700 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Today
            </button>
            <div className="flex items-center gap-1">
              <button 
                onClick={handlePrevMonth}
                className="p-2 hover:bg-slate-50 rounded-xl text-slate-500 cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button 
                onClick={handleNextMonth}
                className="p-2 hover:bg-slate-50 rounded-xl text-slate-500 cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
            <h3 className="font-display font-bold text-lg text-slate-800 ml-2">{monthLabel}</h3>
          </div>

          {/* View Toggles & Filters */}
          <div className="flex flex-wrap items-center gap-3">
            {/* View Type selector */}
            <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-100">
              {(['month', 'week', 'agenda'] as const).map((view) => (
                <button
                  key={view}
                  onClick={() => setViewType(view)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                    viewType === view 
                      ? 'bg-white text-slate-800 shadow-xs' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {view}
                </button>
              ))}
            </div>

            {/* Export (.ICS) Action Dropdown */}
            <div className="relative" ref={exportDropdownRef}>
              <button
                onClick={() => setShowExportDropdown(!showExportDropdown)}
                className="px-4 py-2 bg-slate-50 border border-slate-100 text-xs font-semibold text-slate-700 rounded-xl hover:bg-slate-100 transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Download size={14} />
                <span>Export</span>
              </button>
              
              {showExportDropdown && (
                <div className="absolute right-0 top-11 w-52 bg-white border border-slate-100 rounded-2xl shadow-lg p-2.5 z-50 flex flex-col gap-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2.5 py-1 block">iCal Export Options</span>
                  <button
                    onClick={handleExportThisMonth}
                    className="w-full text-left px-2.5 py-2 hover:bg-slate-50 rounded-xl text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                  >
                    This Month ({currentDate.toLocaleString([], { month: 'short' })})
                  </button>
                  <button
                    onClick={handleExportFiltered}
                    className="w-full text-left px-2.5 py-2 hover:bg-slate-50 rounded-xl text-xs font-medium text-slate-700 transition-colors cursor-pointer"
                  >
                    Active Filter Platforms
                  </button>
                  <button
                    onClick={handleExportAll}
                    className="w-full text-left px-2.5 py-2 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                  >
                    All Upcoming Contests
                  </button>
                </div>
              )}
            </div>

            {/* Download ICS Button */}
            <button
              onClick={() => downloadICS(filteredContests, 'contests.ics')}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white rounded-xl transition-colors flex items-center gap-2 cursor-pointer"
              title="Download active filter contests as ICS calendar file"
            >
              <Download size={14} />
              <span>Download ICS</span>
            </button>

            {/* Filter Dropdown Toggle */}
            <div className="relative" ref={filterDropdownRef}>
              <button 
                onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                className="px-4 py-2 bg-slate-50 border border-slate-100 text-xs font-semibold text-slate-700 rounded-xl hover:bg-slate-100 transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Filter size={14} />
                <span>Filters</span>
              </button>

              {showFilterDropdown && (
                <div className="absolute right-0 top-11 w-48 bg-white border border-slate-100 rounded-2xl shadow-lg p-3.5 z-50 flex flex-col gap-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1 block mb-1">Filter Platforms</span>
                  {Object.entries(PLATFORMS).map(([key, config]) => (
                    <label key={key} className="flex items-center gap-2.5 px-1 py-1 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors">
                      <input 
                        type="checkbox"
                        checked={activeFilters[key as PlatformType]}
                        onChange={() => toggleFilter(key as PlatformType)}
                        className="rounded border-slate-200 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      />
                      <span className="text-xs text-slate-700 capitalize flex items-center gap-1.5">
                        <span>{config.logo}</span>
                        <span>{config.name}</span>
                      </span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* MONTH VIEW GRID */}
        {viewType === 'month' && (
          <div className="flex-1 overflow-x-auto pb-2">
            <div className="min-w-[720px] lg:min-w-0">
              {/* Mon - Sun Headers */}
              <div className="grid grid-cols-7 border-b border-slate-100 pb-3 text-center text-xs font-bold text-slate-400">
                <span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span>
              </div>

              {/* Grid Days */}
              <div className="grid grid-cols-7 border-l border-slate-50 border-t border-slate-50">
                {monthGridDays.map((cell, idx) => {
                  const dateKey = cell.date.toDateString();
                  const isToday = cell.isCurrentMonth && cell.date.toDateString() === new Date().toDateString();
                  
                  // Get contests scheduled on this exact day
                  const dayContests = filteredContests.filter(c => new Date(c.startTime).toDateString() === dateKey);

                  return (
                    <div 
                      key={idx} 
                      className={`min-h-24 sm:min-h-28 p-2 border-r border-b border-slate-100 flex flex-col justify-between transition-colors ${
                        cell.isCurrentMonth ? 'bg-white' : 'bg-slate-50/20 text-slate-300'
                      }`}
                    >
                      {/* Day number */}
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center ${
                          isToday 
                            ? 'bg-blue-600 text-white shadow-xs' 
                            : cell.isCurrentMonth ? 'text-slate-800' : 'text-slate-400'
                        }`}>
                          {cell.day}
                        </span>
                      </div>

                      {/* Day Contest Pills */}
                      <div className="flex flex-col gap-1 mt-2 flex-1 justify-end">
                        {dayContests.slice(0, 3).map((contest) => {
                          const config = PLATFORMS[contest.platform] || PLATFORMS.others;
                          const formattedTime = new Date(contest.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
                          return (
                            <button
                              key={contest.id}
                              onClick={() => onSelectContest(contest)}
                              className={`w-full text-left truncate text-[10px] font-semibold px-2 py-1 rounded-lg border flex items-center gap-1 transition-all hover:scale-[1.02] cursor-pointer ${config.bgClass} ${config.textClass} ${config.borderClass}`}
                              title={contest.title}
                            >
                              <span className="font-mono text-[9px] shrink-0 opacity-80">{formattedTime}</span>
                              <span className="truncate">{contest.title}</span>
                            </button>
                          );
                        })}
                        {dayContests.length > 3 && (
                          <span className="text-[9px] font-semibold text-slate-400 pl-1.5 block">
                            +{dayContests.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* WEEK VIEW GRID */}
        {viewType === 'week' && (
          <div className="flex-1 overflow-x-auto">
            <div className="min-w-[600px]">
              <div className="grid grid-cols-7 border-b border-slate-100 pb-3 text-center text-xs font-bold text-slate-400">
                {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => {
                  // Get current date offset
                  const temp = new Date(currentDate);
                  const currentDayOfWeek = (temp.getDay() + 6) % 7;
                  const dayOffset = idx - currentDayOfWeek;
                  const targetDay = new Date(temp.setDate(temp.getDate() + dayOffset));
                  const isDayToday = targetDay.toDateString() === new Date().toDateString();

                  return (
                    <div key={idx} className="flex flex-col items-center gap-1">
                      <span>{day}</span>
                      <span className={`text-xs w-6 h-6 rounded-full flex items-center justify-center font-bold ${
                        isDayToday ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-800'
                      }`}>
                        {targetDay.getDate()}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Day lists */}
              <div className="grid grid-cols-7 border-l border-t border-slate-50 divide-x divide-slate-100 min-h-80">
                {[...Array(7)].map((_, idx) => {
                  const temp = new Date(currentDate);
                  const currentDayOfWeek = (temp.getDay() + 6) % 7;
                  const dayOffset = idx - currentDayOfWeek;
                  const targetDay = new Date(temp.setDate(temp.getDate() + dayOffset));
                  
                  const dayContests = filteredContests.filter(c => 
                    new Date(c.startTime).toDateString() === targetDay.toDateString()
                  );

                  return (
                    <div key={idx} className="p-3 flex flex-col gap-2 bg-white">
                      {dayContests.length > 0 ? (
                        dayContests.map((contest) => {
                          const config = PLATFORMS[contest.platform] || PLATFORMS.others;
                          const formattedTime = new Date(contest.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                          return (
                            <div 
                              key={contest.id}
                              onClick={() => onSelectContest(contest)}
                              className={`p-2.5 rounded-xl border cursor-pointer transition-all hover:scale-[1.02] flex flex-col gap-1.5 ${config.bgClass} ${config.textClass} ${config.borderClass}`}
                            >
                              <span className="text-[10px] font-mono leading-none font-bold block">{formattedTime}</span>
                              <span className="text-[11px] font-bold leading-snug line-clamp-2">{contest.title}</span>
                              <span className="text-[9px] block font-medium uppercase opacity-75">{config.name}</span>
                            </div>
                          );
                        })
                      ) : (
                        <span className="text-[10px] text-slate-300 text-center py-8">No Contests</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* AGENDA VIEW */}
        {viewType === 'agenda' && (
          <div className="flex-1 flex flex-col gap-4 mt-2">
            {filteredContests.length > 0 ? (
              filteredContests
                .filter(c => new Date(c.startTime).getTime() > Date.now() - 86400000) // from yesterday onwards
                .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
                .map((contest) => {
                  const config = PLATFORMS[contest.platform] || PLATFORMS.others;
                  const cDate = new Date(contest.startTime);
                  return (
                    <div 
                      key={contest.id}
                      onClick={() => onSelectContest(contest)}
                      className="group flex flex-col sm:flex-row sm:items-center justify-between p-4.5 bg-slate-50/50 hover:bg-slate-50 border border-slate-50 hover:border-slate-100 rounded-2xl transition-all cursor-pointer gap-4"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center font-bold text-lg">
                          {config.logo}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-indigo-600">{contest.title}</h4>
                          <span className="text-xs text-slate-400 capitalize">{config.name}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-6 justify-between sm:justify-end">
                        <div className="text-left sm:text-right">
                          <span className="text-xs font-bold text-slate-700 block">
                            {cDate.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                            {cDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({user.timezone})
                          </span>
                        </div>
                        <span className={`text-[10px] font-semibold font-mono px-2.5 py-1 rounded-full ${config.textClass} ${config.bgClass}`}>
                          {contest.tag || 'Contest'}
                        </span>
                      </div>
                    </div>
                  );
                })
            ) : (
              <div className="py-16 text-center">
                <CalendarClock className="mx-auto text-slate-300 mb-2" size={32} />
                <p className="text-sm text-slate-400">No events matched active filters.</p>
              </div>
            )}
          </div>
        )}

      </div>

      {/* RIGHT COLUMN: UPCOMING TODAY, CALENDAR SYNC, TIMEZONE PANEL */}
      <div className="xl:col-span-3 flex flex-col gap-6">
        
        {/* Upcoming Today Panel */}
        <div className="bg-white rounded-[24px] border border-slate-900/5 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4.5">
            <h4 className="text-xs font-bold text-slate-800 tracking-tight flex items-center gap-1.5">
              <CalendarClock size={15} className="text-blue-500" />
              <span>Upcoming Today</span>
            </h4>
            <span className="text-[10px] font-mono text-slate-400 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-full font-bold">
              {todaysContests.length}
            </span>
          </div>

          <div className="flex flex-col gap-3.5">
            {todaysContests.length > 0 ? (
              todaysContests.map((c) => {
                const config = PLATFORMS[c.platform] || PLATFORMS.others;
                return (
                  <div 
                    key={c.id}
                    onClick={() => onSelectContest(c)}
                    className="p-3 bg-slate-50/50 hover:bg-slate-50 border border-slate-50 hover:border-slate-100 rounded-2xl cursor-pointer transition-all flex flex-col gap-1.5 group"
                  >
                    <span className="text-[9px] font-mono font-bold text-slate-400 leading-none">
                      {new Date(c.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <h5 className="text-xs font-bold text-slate-800 line-clamp-2 leading-snug group-hover:text-indigo-600 transition-colors">
                      {c.title}
                    </h5>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-[9px] text-slate-400 font-semibold uppercase">{config.name}</span>
                      <span className={`text-[8px] font-mono px-2 py-0.5 rounded-full ${config.textClass} ${config.bgClass}`}>
                        {c.tag || 'Rated'}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-400 text-center py-6 leading-relaxed">No contests starting today. Enjoy your rest or practice! 💻</p>
            )}
          </div>
        </div>

        {/* Calendar Sync Integration Panel */}
        <div className="bg-white rounded-[24px] border border-slate-900/5 p-6 shadow-xs">
          <h4 className="text-xs font-bold text-slate-800 tracking-tight flex items-center gap-1.5 mb-4.5">
            <RefreshCw size={14} className="text-emerald-500" />
            <span>Calendar Sync</span>
          </h4>

          <div className="flex flex-col gap-3">
            {[
              { id: 'google', name: 'Google Calendar', color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
              { id: 'outlook', name: 'Outlook Calendar', color: 'bg-blue-50 text-blue-600 border-blue-100' },
              { id: 'apple', name: 'Apple Calendar', color: 'bg-violet-50 text-violet-600 border-violet-100' },
            ].map((prov) => {
              const isConnected = prov.id === 'google' ? isGoogleConnected : syncStatus[prov.id];
              return (
                <div key={prov.id} className="flex items-center justify-between p-3 bg-[#FAFBFD] border border-slate-50 rounded-2xl">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-100 flex items-center justify-center font-bold text-xs">
                      {prov.id === 'google' ? '📅' : prov.id === 'outlook' ? '💻' : '🍎'}
                    </div>
                    <span className="text-xs font-bold text-slate-700">{prov.name}</span>
                  </div>
                  <button
                    onClick={() => toggleSync(prov.id)}
                    className={`px-3 py-1.5 rounded-xl text-[10px] font-semibold transition-all cursor-pointer ${
                      isConnected 
                        ? 'bg-emerald-50 border border-emerald-100 text-emerald-600' 
                        : 'bg-white border border-slate-100 text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {isConnected ? 'Connected' : 'Connect'}
                  </button>
                </div>
              );
            })}
          </div>

          <button 
            type="button"
            onClick={() => setShowGoogleSyncModal(true)}
            className="w-full mt-4 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-100 font-display font-semibold text-xs rounded-xl transition-all cursor-pointer"
          >
            Manage Sync Integrations
          </button>
        </div>

        {/* Timezone panel */}
        <div className="bg-white rounded-[24px] border border-slate-900/5 p-6 shadow-xs">
          <h4 className="text-xs font-bold text-slate-800 tracking-tight flex items-center gap-1.5 mb-4.5">
            <Globe size={14} className="text-indigo-500" />
            <span>Timezone & Time</span>
          </h4>

          <div className="flex flex-col gap-2 mb-4.5 bg-slate-50/50 p-4 rounded-2xl border border-slate-50">
            <span className="text-[10px] text-slate-400 font-semibold uppercase font-mono block">Current Time</span>
            <span className="text-xl font-bold text-slate-800 font-display tracking-tight block">
              {formatCurrentTime()}
            </span>
            <span className="text-[10px] text-slate-400 font-mono block mt-1">
              Active Timezone: <span className="font-semibold text-slate-700">{user.timezone} (UTC+6)</span>
            </span>
          </div>

          {isChangingTz ? (
            <form onSubmit={handleTzSubmit} className="flex flex-col gap-2">
              <select 
                value={customTz}
                onChange={(e) => setCustomTz(e.target.value)}
                className="bg-white border border-slate-200 text-xs rounded-xl px-3 py-2 text-slate-700 focus:outline-none cursor-pointer"
              >
                <option value="Asia/Dhaka">Asia/Dhaka (GMT+6)</option>
                <option value="Asia/Kolkata">Asia/Kolkata (GMT+5:30)</option>
                <option value="UTC">UTC (GMT+0)</option>
                <option value="America/New_York">America/New_York (GMT-4)</option>
                <option value="Europe/London">Europe/London (GMT+1)</option>
                <option value="Asia/Tokyo">Asia/Tokyo (GMT+9)</option>
              </select>
              <div className="flex gap-2 justify-end">
                <button 
                  type="button" 
                  onClick={() => setIsChangingTz(false)} 
                  className="px-3 py-1.5 text-[10px] text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="px-3 py-1.5 bg-brand-lime text-black rounded-lg text-[10px] font-semibold cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          ) : (
            <button 
              type="button"
              onClick={() => setIsChangingTz(true)}
              className="w-full py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-100 font-display font-semibold text-xs rounded-xl transition-all cursor-pointer"
            >
              Change Timezone
            </button>
          )}
        </div>

      </div>

      {/* GOOGLE CALENDAR SYNC CONFIGURATION MODAL */}
      {showGoogleSyncModal && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-[99] animate-fade-in">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl w-full max-w-lg overflow-hidden animate-slide-up">
            
            {/* Header */}
            <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg shadow-sm border border-emerald-100/50">
                  📅
                </div>
                <div>
                  <h3 className="font-display font-bold text-slate-800 text-base">Google Calendar Sync</h3>
                  <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50/70 px-2 py-0.5 rounded-full font-bold">Real-time AutoSync Active</span>
                </div>
              </div>
              <button 
                onClick={() => setShowGoogleSyncModal(false)}
                className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                title="Close"
              >
                ✕
              </button>
            </div>

            {/* Content body */}
            <div className="p-6 flex flex-col gap-5.5">
              
              {/* Profile Account banner */}
              {isGoogleConnected && googleUser ? (
                <div className="flex items-center justify-between p-3.5 bg-[#FAFBFD] border border-slate-100 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <img 
                      src={googleUser.photoURL || user.avatarUrl} 
                      alt={googleUser.displayName || user.name} 
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full border border-slate-200/60 shadow-xs" 
                    />
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-800">{googleUser.displayName || user.name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">Synced: {googleUser.email || user.email}</span>
                    </div>
                  </div>
                  
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDialog({
                        title: "Disconnect Google Calendar?",
                        message: "Are you sure you want to disconnect Google Calendar?",
                        onConfirm: async () => {
                          await logout();
                          setIsGoogleConnected(false);
                          setGoogleUser(null);
                          setShowGoogleSyncModal(false);
                          setConfirmDialog(null);
                        }
                      });
                    }}
                    className="p-2.5 text-rose-500 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-xl transition-all text-xs font-semibold cursor-pointer flex items-center gap-1"
                  >
                    <Trash2 size={13} />
                    <span>Disconnect</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-6 border border-dashed border-slate-200 rounded-2xl bg-[#FAFBFD]">
                  <p className="text-xs text-slate-500 mb-4 text-center">Connect your Google account to automatically sync your registered contests with your personal Google Calendar.</p>
                  
                  {/* Iframe Hint Banner */}
                  {window.self !== window.top && (
                    <div className="w-full mb-4 p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-[11px] text-indigo-700 leading-normal flex items-start gap-2">
                      <AlertCircle size={14} className="mt-0.5 shrink-0 text-indigo-500" />
                      <span>
                        <strong>Note:</strong> Running in an iframe. Secure logins may be blocked. If sign-in fails, click the <strong>"Open in new tab"</strong> icon at the top-right of your screen!
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const res = await googleSignIn();
                        if (res) {
                          setIsGoogleConnected(true);
                          setGoogleUser(res.user);
                        }
                      } catch (err: any) {
                        console.error("Sign-in failed inside modal:", err);
                        const errMsg = err.message || String(err);
                        if (errMsg.includes('popup-closed-by-user') || err.code === 'auth/popup-closed-by-user') {
                          setErrorDialog({
                            title: "Sign-In Blocked or Cancelled",
                            message: "Google Sign-In popup was closed or blocked. Because this app is running in an iframe preview, browsers often block secure popups. Please click the 'Open in new tab' button at the top-right of your preview frame and try again!",
                            isIframeWarning: true
                          });
                        } else {
                          setErrorDialog({
                            title: "Google Sign-In Failed",
                            message: errMsg
                          });
                        }
                      }
                    }}
                    className="px-4 py-2 bg-[#4285F4] hover:bg-[#357ae8] text-xs font-semibold text-white rounded-xl transition-colors cursor-pointer flex items-center gap-2 shadow-xs"
                  >
                    <span>Connect Google Calendar</span>
                  </button>
                </div>
              )}

              {/* Form Settings */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sync Frequency</label>
                  <select 
                    value={syncInterval} 
                    onChange={(e) => setSyncInterval(e.target.value)}
                    className="bg-slate-50/50 border border-slate-100 text-xs rounded-xl px-3 py-2.5 text-slate-700 font-medium focus:outline-none cursor-pointer"
                  >
                    <option value="hourly">Hourly Auto-Sync</option>
                    <option value="daily">Daily Sync Digest</option>
                    <option value="realtime">Instant Live-Sync</option>
                    <option value="manual">Manual Push Only</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Default Notifications</label>
                  <select 
                    value={reminderOffset} 
                    onChange={(e) => setReminderOffset(e.target.value)}
                    className="bg-slate-50/50 border border-slate-100 text-xs rounded-xl px-3 py-2.5 text-slate-700 font-medium focus:outline-none cursor-pointer"
                  >
                    <option value="15m">15 mins before</option>
                    <option value="30m">30 mins before</option>
                    <option value="1h">1 hour before</option>
                    <option value="2h">2 hours before</option>
                    <option value="1d">1 day before</option>
                  </select>
                </div>
              </div>

              {/* Granular Platforms to Sync */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Platforms to Sync</span>
                <div className="grid grid-cols-2 gap-2.5">
                  {Object.entries(PLATFORMS).slice(0, 4).map(([key, config]) => (
                    <label 
                      key={key} 
                      className={`flex items-center justify-between p-2.5 border rounded-2xl cursor-pointer transition-all ${
                        enabledPlatforms[key] 
                          ? 'bg-slate-50/30 border-slate-100' 
                          : 'bg-white border-slate-100/50 opacity-60'
                      }`}
                    >
                      <span className="text-xs text-slate-700 capitalize flex items-center gap-2">
                        <span className="text-sm">{config.logo}</span>
                        <span className="font-semibold">{config.name}</span>
                      </span>
                      <input 
                        type="checkbox"
                        checked={enabledPlatforms[key] || false}
                        onChange={() => setEnabledPlatforms(prev => ({ ...prev, [key]: !prev[key] }))}
                        className="rounded border-slate-200 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      />
                    </label>
                  ))}
                </div>
              </div>

            </div>

            {/* Actions footer */}
            <div className="p-6 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between gap-3">
              <span className="text-[10px] text-slate-400 font-mono">Last synced: Just now</span>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={triggerManualSync}
                  disabled={isSyncing}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
                >
                  <RefreshCw size={13} className={isSyncing ? 'animate-spin' : ''} />
                  <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveSettings}
                  className="px-5 py-2.5 bg-brand-lime text-black text-xs font-bold rounded-xl shadow-md hover:shadow-[0_4px_12px_rgba(217,255,63,0.3)] transition-all cursor-pointer"
                >
                  Save Settings
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Custom Error Dialog Modal */}
      {errorDialog && (
        <div className="fixed inset-0 z-[110] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-[24px] border border-slate-100 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 flex flex-col items-center text-center gap-4">
              <div className="w-12 h-12 rounded-full bg-rose-50 flex items-center justify-center text-rose-500">
                <AlertCircle size={24} />
              </div>
              <div className="flex flex-col gap-1.5">
                <h3 className="text-sm font-bold text-slate-800">{errorDialog.title}</h3>
                <p className="text-xs text-slate-500 leading-normal whitespace-pre-wrap">{errorDialog.message}</p>
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-50 flex flex-col gap-2">
              {errorDialog.isIframeWarning && (
                <a
                  href={window.location.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl text-center flex items-center justify-center gap-1.5"
                >
                  <ExternalLink size={12} />
                  <span>Open in New Tab</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => setErrorDialog(null)}
                className="w-full py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Confirm Dialog Modal */}
      {confirmDialog && (
        <div className="fixed inset-0 z-[110] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white max-w-md w-full rounded-[24px] border border-slate-100 shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 flex flex-col items-center text-center gap-4">
              <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center text-amber-500">
                <AlertTriangle size={24} />
              </div>
              <div className="flex flex-col gap-1.5">
                <h3 className="text-sm font-bold text-slate-800">{confirmDialog.title}</h3>
                <p className="text-xs text-slate-500 leading-normal">{confirmDialog.message}</p>
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-slate-50 flex gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="flex-1 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDialog.onConfirm}
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
              >
                Disconnect
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
