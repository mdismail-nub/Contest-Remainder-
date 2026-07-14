export type PlatformType = 'codeforces' | 'atcoder' | 'codechef' | 'leetcode' | 'hackerrank' | 'toph' | 'others';

export interface Contest {
  id: string;
  title: string;
  platform: PlatformType;
  startTime: string; // ISO string
  durationSeconds: number;
  url: string;
  tag?: string; // e.g. "Div. 2", "Rated", "Starters 161", "Practice"
  registered?: boolean;
  bookmarked?: boolean;
  reminderActive?: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  avatarUrl: string;
  handle_cf: string;
  handle_atcoder: string;
  handle_codechef: string;
  handle_leetcode: string;
  timezone: string;
  proPlan: boolean;
  streakDays: number;
  notificationSound?: string;
  calendarSyncInterval?: string;
  calendarReminderOffset?: string;
  calendarPlatforms?: Record<string, boolean>;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  contestId?: string;
  updatedAt: string;
}

export interface ReminderSetting {
  id: string;
  contestId: string;
  offsetMinutes: number; // e.g. 15, 60, 1440
  enabled: boolean;
}

export interface PlatformConfig {
  id: PlatformType;
  name: string;
  color: string; // Tailwind tint color or hex
  textClass: string;
  bgClass: string;
  borderClass: string;
  logo: string; // Emoji or custom text-based indicator
  websiteUrl: string;
}
