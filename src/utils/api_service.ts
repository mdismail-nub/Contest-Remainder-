import { Contest, UserProfile, Note, ReminderSetting } from '../types';

export interface PlatformStats {
  solvedProblems: number;
  attemptedProblems: number;
  acceptanceRate: number;
  currentRating?: number;
  maxRating?: number;
  rank?: string;
  country?: string;
  organization?: string;
  avatar?: string;
  difficultyStats: { difficulty: string; count: number }[];
  topicStats: { topic: string; count: number }[];
  languageStats: { language: string; count: number }[];
  recentSubmissions: {
    id: string;
    problemName: string;
    verdict: string;
    language: string;
    time: string;
  }[];
  ratingHistory: { date: string; rating: number }[];
  heatmap?: Record<string, number>;
}

export interface AggregatedStatsResponse {
  platforms: {
    codeforces: PlatformStats | null;
    leetcode: PlatformStats | null;
    codechef: PlatformStats | null;
    atcoder: PlatformStats | null;
  };
  summary: {
    totalSolved: number;
    totalAttempted: number;
    streakDays: number;
  };
}

export interface NotificationItem {
  id: string;
  text: string;
  time: string;
  read: boolean;
}

// Fetch helper to manage API calls safely with simple JSON responses
async function fetchJSON<T = any>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {})
    }
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`API Error ${response.status}: ${text || response.statusText}`);
  }

  return response.json() as Promise<T>;
}

export const ApiService = {
  // Contests
  async getContests(): Promise<{ contests: Contest[]; lastSyncTime: string }> {
    return fetchJSON('/api/contests');
  },

  async syncContests(): Promise<{ success: boolean; contests: Contest[]; lastSyncTime: string }> {
    return fetchJSON('/api/contests/sync', { method: 'POST' });
  },

  async toggleRegister(contestId: string): Promise<{ success: boolean; registered: boolean; contests: Contest[] }> {
    return fetchJSON('/api/contests/toggle-register', {
      method: 'POST',
      body: JSON.stringify({ contestId })
    });
  },

  async toggleBookmark(contestId: string): Promise<{ success: boolean; bookmarked: boolean; contests: Contest[] }> {
    return fetchJSON('/api/contests/toggle-bookmark', {
      method: 'POST',
      body: JSON.stringify({ contestId })
    });
  },

  // User Profile
  async getUserProfile(): Promise<UserProfile> {
    return fetchJSON('/api/user/profile');
  },

  async updateUserProfile(profile: Partial<UserProfile>): Promise<{ success: boolean; user: UserProfile }> {
    return fetchJSON('/api/user/profile', {
      method: 'POST',
      body: JSON.stringify(profile)
    });
  },

  // Real-time Platform Statistics (Codeforces, LeetCode, CodeChef, AtCoder)
  async getUserStats(): Promise<AggregatedStatsResponse> {
    return fetchJSON('/api/user/stats');
  },

  // Reminders
  async getReminders(): Promise<ReminderSetting[]> {
    return fetchJSON('/api/reminders');
  },

  async toggleReminder(contestId: string, offsetMinutes: number, enabled: boolean): Promise<{ success: boolean; reminders: ReminderSetting[]; contests: Contest[] }> {
    return fetchJSON('/api/reminders/toggle', {
      method: 'POST',
      body: JSON.stringify({ contestId, offsetMinutes, enabled })
    });
  },

  // Calendar Notes
  async getNotes(): Promise<Note[]> {
    return fetchJSON('/api/notes');
  },

  async saveNote(note: { id?: string; title: string; content: string; contestId?: string }): Promise<{ success: boolean; notes: Note[] }> {
    return fetchJSON('/api/notes', {
      method: 'POST',
      body: JSON.stringify(note)
    });
  },

  async deleteNote(id: string): Promise<{ success: boolean; notes: Note[] }> {
    return fetchJSON(`/api/notes/${id}`, { method: 'DELETE' });
  },

  // Notifications
  async getNotifications(): Promise<NotificationItem[]> {
    return fetchJSON('/api/notifications');
  },

  async clearNotifications(): Promise<{ success: boolean; notifications: NotificationItem[] }> {
    return fetchJSON('/api/notifications/clear', { method: 'POST' });
  },

  // Email collection subscription
  async collectEmail(email: string): Promise<{ success: boolean; message: string }> {
    return fetchJSON('/api/collect-email', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  }
};
