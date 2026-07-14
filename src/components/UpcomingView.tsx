import React, { useState } from 'react';
import { Search, Filter, Bell, Bookmark, ArrowUpRight, HelpCircle, AlertCircle, RefreshCw, Layers } from 'lucide-react';
import { Contest, PlatformType } from '../types';
import { PLATFORMS } from '../data';

interface UpcomingViewProps {
  contests: Contest[];
  onSelectContest: (contest: Contest) => void;
  onToggleBookmark: (contestId: string) => void;
  onToggleReminder: (contestId: string) => void;
  onToggleRegister: (contestId: string) => void;
}

export default function UpcomingView({
  contests,
  onSelectContest,
  onToggleBookmark,
  onToggleReminder,
  onToggleRegister
}: UpcomingViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformType | 'all'>('all');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'registered' | 'bookmarked' | 'reminders'>('all');
  const [sortBy, setSortBy] = useState<'time' | 'duration'>('time');

  // Format date helper
  const formatDateFull = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatTimeFull = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Filter logic
  const filteredContests = contests
    .filter(c => {
      // 1. Search Query
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch = !query || c.title.toLowerCase().includes(query) || c.platform.toLowerCase().includes(query);

      // 2. Platform Selection
      const matchesPlatform = selectedPlatform === 'all' || c.platform === selectedPlatform;

      // 3. Status selection
      let matchesStatus = true;
      if (selectedStatus === 'registered') matchesStatus = !!c.registered;
      else if (selectedStatus === 'bookmarked') matchesStatus = !!c.bookmarked;
      else if (selectedStatus === 'reminders') matchesStatus = !!c.reminderActive;

      return matchesSearch && matchesPlatform && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'time') {
        return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
      } else {
        return b.durationSeconds - a.durationSeconds;
      }
    });

  return (
    <div className="flex flex-col gap-6 pb-12">
      <div>
        <h2 className="font-display font-bold text-3xl tracking-tight text-slate-900">Upcoming Contests</h2>
        <p className="text-sm text-slate-500 mt-1">Browse, filter, search, and register for upcoming coding matches on linked platforms.</p>
      </div>

      {/* FILTER & SEARCH PANEL */}
      <div className="bg-white rounded-[24px] border border-slate-900/5 p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Left Side searches */}
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center flex-1">
          <div className="flex items-center gap-2 px-3.5 py-2 bg-[#FAFBFD] border border-slate-100 rounded-xl max-w-xs flex-1 focus-within:border-slate-200">
            <Search size={15} className="text-slate-400 shrink-0" />
            <input 
              type="text" 
              placeholder="Filter by title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none w-full"
            />
          </div>

          {/* Platform selector */}
          <select
            value={selectedPlatform}
            onChange={(e) => setSelectedPlatform(e.target.value as PlatformType | 'all')}
            className="bg-[#FAFBFD] border border-slate-100 text-xs text-slate-700 rounded-xl px-3 py-2.5 focus:outline-none"
          >
            <option value="all">All Platforms</option>
            {Object.entries(PLATFORMS).map(([key, config]) => (
              <option key={key} value={key}>{config.name}</option>
            ))}
          </select>

          {/* Status filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value as any)}
            className="bg-[#FAFBFD] border border-slate-100 text-xs text-slate-700 rounded-xl px-3 py-2.5 focus:outline-none"
          >
            <option value="all">All States</option>
            <option value="registered">Registered</option>
            <option value="bookmarked">Bookmarked</option>
            <option value="reminders">Reminders Set</option>
          </select>
        </div>

        {/* Sort select */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Sort:</span>
          <div className="flex bg-[#FAFBFD] p-1 border border-slate-100 rounded-xl">
            <button
              onClick={() => setSortBy('time')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                sortBy === 'time' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Starts In
            </button>
            <button
              onClick={() => setSortBy('duration')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                sortBy === 'duration' ? 'bg-white text-slate-800 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Duration
            </button>
          </div>
        </div>

      </div>

      {/* CONTESTS MATRIX LISTING */}
      <div className="bg-white border border-slate-900/5 rounded-[24px] shadow-xs overflow-hidden">
        {filteredContests.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-50/50">
                  <th className="px-6 py-4">Platform</th>
                  <th className="px-6 py-4">Contest Title</th>
                  <th className="px-6 py-4">Schedule Date</th>
                  <th className="px-6 py-4">Duration</th>
                  <th className="px-6 py-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredContests.map((contest) => {
                  const config = PLATFORMS[contest.platform] || PLATFORMS.others;
                  const durationHrs = Math.floor(contest.durationSeconds / 3600);
                  const durationMins = Math.floor((contest.durationSeconds % 3600) / 60);

                  return (
                    <tr key={contest.id} className="hover:bg-slate-50/40 transition-colors group">
                      {/* Platform Logo */}
                      <td className="px-6 py-4.5 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl shrink-0">{config.logo}</span>
                          <span className="text-xs font-bold text-slate-700 capitalize">{config.name}</span>
                        </div>
                      </td>

                      {/* Contest Title */}
                      <td className="px-6 py-4.5">
                        <div className="flex flex-col gap-1 max-w-sm sm:max-w-md">
                          <span className="text-sm font-bold text-slate-800 line-clamp-1 group-hover:text-indigo-600 transition-colors">
                            {contest.title}
                          </span>
                          <div className="flex items-center gap-2">
                            {contest.tag && (
                              <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full ${config.bgClass} ${config.textClass}`}>
                                {contest.tag}
                              </span>
                            )}
                            {contest.registered && (
                              <span className="text-[9px] font-mono font-bold px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-full">
                                Registered
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Schedule date */}
                      <td className="px-6 py-4.5 whitespace-nowrap">
                        <div className="text-xs">
                          <span className="font-bold text-slate-700 block">{formatDateFull(contest.startTime)}</span>
                          <span className="text-slate-400 font-mono mt-0.5 block">{formatTimeFull(contest.startTime)} (UTC+6)</span>
                        </div>
                      </td>

                      {/* Duration */}
                      <td className="px-6 py-4.5 whitespace-nowrap text-xs font-mono text-slate-500">
                        {durationHrs} hrs {durationMins > 0 ? `${durationMins} mins` : ''}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4.5 whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          {/* Register toggle */}
                          <button
                            onClick={() => onToggleRegister(contest.id)}
                            className={`px-3 py-1.5 rounded-xl text-[10px] font-semibold border transition-all cursor-pointer ${
                              contest.registered
                                ? 'bg-emerald-50 border-emerald-100 text-emerald-600'
                                : 'bg-white border-slate-150 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {contest.registered ? 'Registered' : 'Register'}
                          </button>

                          {/* Reminder */}
                          <button
                            onClick={() => onToggleReminder(contest.id)}
                            className={`p-2 rounded-xl border transition-all ${
                              contest.reminderActive
                                ? 'bg-amber-50 border-amber-100 text-amber-500'
                                : 'bg-white border-slate-100 text-slate-400 hover:text-slate-800'
                            }`}
                            title="Toggle Alerts Notification"
                          >
                            <Bell size={13} fill={contest.reminderActive ? "currentColor" : "none"} />
                          </button>

                          {/* Bookmark */}
                          <button
                            onClick={() => onToggleBookmark(contest.id)}
                            className={`p-2 rounded-xl border transition-all ${
                              contest.bookmarked
                                ? 'bg-rose-50 border-rose-100 text-rose-500'
                                : 'bg-white border-slate-100 text-slate-400 hover:text-slate-800'
                            }`}
                            title="Add to Bookmarks"
                          >
                            <Bookmark size={13} fill={contest.bookmarked ? "currentColor" : "none"} />
                          </button>

                          {/* Details Link */}
                          <button
                            onClick={() => onSelectContest(contest)}
                            className="p-2 bg-slate-50 border border-slate-100 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-xl"
                            title="View Contest Overlay"
                          >
                            <ArrowUpRight size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-20 text-center flex flex-col items-center">
            <Layers className="text-slate-300 mb-2" size={36} />
            <p className="text-sm text-slate-500 font-medium">No contests matched your filter metrics.</p>
            <span className="text-xs text-slate-400 block mt-1">Try modifying search tags or clearing options.</span>
          </div>
        )}
      </div>
    </div>
  );
}
