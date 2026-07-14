import React, { useState, useEffect, useRef } from 'react';
import { Search, Bell, Check, Trash2, CalendarClock, ExternalLink, Moon, Sparkles, Menu } from 'lucide-react';
import { Contest, UserProfile } from '../types';

interface HeaderProps {
  contests: Contest[];
  onSearch: (query: string) => void;
  onSelectContest: (contest: Contest) => void;
  user: UserProfile;
  onOpenSidebar?: () => void;
}

export default function Header({ contests, onSearch, onSelectContest, user, onOpenSidebar }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [notifications, setNotifications] = useState<{ id: string; text: string; time: string; read: boolean; contestId?: string }[]>([
    { id: '1', text: 'Codeforces Round 992 (Div. 2) starts soon!', time: '10 mins ago', read: false },
    { id: '2', text: 'Google Calendar automatic sync is fully configured.', time: '1 hour ago', read: false },
    { id: '3', text: 'AtCoder Beginner Contest starts tomorrow.', time: '4 hours ago', read: true },
  ]);
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  // Keyboard shortcut listener for ⌘K or Ctrl K or /
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('global-search-input');
        if (searchInput) searchInput.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    onSearch(query);
    setShowDropdown(query.trim().length > 0);
  };

  const filteredContests = searchQuery.trim() 
    ? contests.filter(c => 
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        c.platform.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 5)
    : [];

  const handleSelectItem = (contest: Contest) => {
    onSelectContest(contest);
    setSearchQuery('');
    setShowDropdown(false);
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const toggleReadStatus = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: !n.read } : n));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between w-full min-h-18 bg-transparent mb-6 gap-4 relative">
      {/* Search Input and Hamburger Menu Wrapper */}
      <div className="flex items-center gap-2.5 w-full sm:max-w-md md:max-w-lg">
        {onOpenSidebar && (
          <button
            onClick={onOpenSidebar}
            className="lg:hidden p-2.5 bg-white border border-slate-950/5 rounded-2xl text-slate-600 hover:text-slate-900 shadow-xs hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0"
            aria-label="Open Sidebar Menu"
          >
            <Menu size={18} />
          </button>
        )}
        
        <div className="relative w-full" ref={dropdownRef}>
          <div className="flex items-center gap-3 bg-white border border-slate-950/5 px-4.5 py-2.5 rounded-full shadow-[0_4px_30px_rgba(15,23,42,0.02)] focus-within:border-slate-900/10 focus-within:shadow-[0_10px_40px_rgba(15,23,42,0.04)] transition-all">
            <Search size={18} className="text-slate-400 shrink-0" />
            <input
              id="global-search-input"
              type="text"
              placeholder="Search contests..."
              value={searchQuery}
              onChange={handleSearchChange}
              onFocus={() => setShowDropdown(searchQuery.trim().length > 0)}
              className="w-full bg-transparent text-slate-800 text-sm focus:outline-none placeholder:text-slate-400"
            />
            <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-50 border border-slate-100 rounded">
              <span>⌘</span><span>K</span>
            </kbd>
          </div>

          {/* Live Search Dropdown */}
          {showDropdown && (
            <div className="absolute top-14 left-0 w-full bg-white border border-slate-100 rounded-3xl shadow-[0_20px_50px_rgba(15,23,42,0.08)] p-3 z-50">
              <h4 className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-3 py-1.5">Contests Match</h4>
              {filteredContests.length > 0 ? (
                <div className="flex flex-col gap-1 mt-1">
                  {filteredContests.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => handleSelectItem(c)}
                      className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-slate-50 text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-slate-800 line-clamp-1">{c.title}</span>
                      </div>
                      <span className="text-[10px] font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full capitalize shrink-0">
                        {c.platform}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-400 px-3 py-4 text-center">No contests found for "{searchQuery}"</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto shrink-0">
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-10 h-10 bg-white border border-slate-950/5 rounded-full flex items-center justify-center relative hover:scale-105 active:scale-95 transition-all shadow-xs cursor-pointer text-slate-600"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-4 h-4 bg-[#D9FF3F] text-black font-semibold text-[9px] rounded-full flex items-center justify-center border-2 border-white">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {showNotifications && (
            <div className="absolute right-0 top-12 w-80 bg-white border border-slate-100 rounded-3xl shadow-[0_25px_60px_rgba(15,23,42,0.1)] p-4 z-50">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                <span className="text-sm font-bold text-slate-800">Notifications</span>
                <div className="flex items-center gap-2">
                  <button onClick={markAllRead} className="text-[10px] font-semibold text-indigo-600 hover:underline cursor-pointer">Mark all read</button>
                  <span className="text-slate-200">|</span>
                  <button onClick={clearNotifications} className="text-[10px] font-semibold text-rose-500 hover:underline cursor-pointer">Clear</button>
                </div>
              </div>

              {notifications.length > 0 ? (
                <div className="flex flex-col gap-2 max-h-60 overflow-y-auto">
                  {notifications.map((n) => (
                    <div 
                      key={n.id} 
                      onClick={() => toggleReadStatus(n.id)}
                      className={`p-2.5 rounded-2xl border transition-all cursor-pointer flex justify-between gap-2 items-start ${n.read ? 'bg-white border-slate-50 opacity-75' : 'bg-indigo-50/30 border-indigo-50'}`}
                    >
                      <div>
                        <p className="text-xs text-slate-700 leading-normal">{n.text}</p>
                        <span className="text-[9px] text-slate-400 mt-1 block font-mono">{n.time}</span>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <span className={`w-1.5 h-1.5 rounded-full mt-1.5 ${n.read ? 'bg-transparent' : 'bg-indigo-600'}`} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <CalendarClock className="mx-auto text-slate-300 mb-2" size={24} />
                  <p className="text-xs text-slate-400">All caught up! No new notifications.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Profile Info */}
        <div className="flex items-center gap-3 bg-white/50 pl-3.5 pr-2 py-1.5 rounded-full border border-slate-950/5">
          <div className="text-right">
            <p className="text-xs font-semibold text-slate-800 leading-tight truncate max-w-28">{user.name}</p>
            <span className="text-[9px] text-slate-400 font-mono block leading-none">{user.email}</span>
          </div>
          <div className="relative shrink-0">
            <img
              src={user.avatarUrl}
              alt={user.name}
              referrerPolicy="no-referrer"
              className="w-8.5 h-8.5 rounded-full border border-slate-200 object-cover shadow-sm"
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white" />
          </div>
        </div>
      </div>
    </div>
  );
}
