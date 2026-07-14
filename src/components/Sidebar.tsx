import React from 'react';
import { 
  LayoutDashboard, 
  Calendar, 
  Award, 
  Bell, 
  Bookmark, 
  BarChart3, 
  FileText, 
  Settings, 
  Zap, 
  User, 
  LogOut,
  Sparkles,
  HelpCircle,
  Inbox,
  X
} from 'lucide-react';
import { UserProfile } from '../types';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  user: UserProfile;
  onUpgradePro: () => void;
  onLogout: () => void;
  onCloseMobileSidebar?: () => void;
}

export default function Sidebar({ currentTab, setCurrentTab, user, onUpgradePro, onLogout, onCloseMobileSidebar }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'upcoming', label: 'Upcoming', icon: Inbox },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'platforms', label: 'Platforms', icon: Award },
    { id: 'reminders', label: 'Reminders', icon: Bell },
    { id: 'bookmarks', label: 'Bookmarks', icon: Bookmark },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'notes', label: 'Notes', icon: FileText },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside id="app-sidebar" className="w-68 bg-white border border-[rgba(15,23,42,0.06)] rounded-[32px] p-6 shadow-[0_10px_50px_rgba(15,23,42,0.06)] flex flex-col justify-between h-full lg:h-[calc(100vh-48px)] lg:sticky lg:top-6 overflow-y-auto">
      {/* Brand Logo */}
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-lime text-black flex items-center justify-center font-display font-bold text-lg shadow-[0_4px_15px_rgba(217,255,63,0.3)]">
              ⚡
            </div>
            <span className="font-display font-bold text-xl text-slate-900 tracking-tight">ContestPulse</span>
          </div>

          {onCloseMobileSidebar && (
            <button 
              onClick={onCloseMobileSidebar}
              className="lg:hidden p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all cursor-pointer"
              title="Close Menu"
            >
              <X size={18} />
            </button>
          )}
        </div>
 
        {/* Menu Items */}
        <nav className="flex flex-col gap-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setCurrentTab(item.id);
                  if (onCloseMobileSidebar) onCloseMobileSidebar();
                }}
                className={`flex items-center gap-3 px-4 py-3 rounded-[18px] text-[15px] transition-all duration-200 cursor-pointer ${
                  isActive 
                    ? 'bg-brand-lime text-slate-900 font-semibold shadow-[0_8px_20px_rgba(217,255,63,0.2)] scale-[1.01]' 
                    : 'text-[#6B7280] font-medium hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-slate-900' : 'text-[#6B7280] group-hover:text-slate-900'} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col gap-5">
        {/* User Card */}
        <div className="border-t border-slate-100 pt-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img 
              src={user.avatarUrl} 
              alt={user.name} 
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full border border-slate-100 object-cover shadow-xs" 
            />
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-slate-900 leading-tight">{user.name}</span>
              <span className="text-xs text-slate-400 font-mono">@{user.handle_cf || 'contest_pulse'}</span>
            </div>
          </div>
          <button 
            onClick={onLogout}
            title="Log Out"
            className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all cursor-pointer"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
