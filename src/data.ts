import { Contest, PlatformConfig, UserProfile, Note } from './types';

export const PLATFORMS: Record<string, PlatformConfig> = {
  codeforces: {
    id: 'codeforces',
    name: 'Codeforces',
    color: '#3B82F6', // Blue
    textClass: 'text-blue-600',
    bgClass: 'bg-blue-50/70',
    borderClass: 'border-blue-100',
    logo: '📊',
    websiteUrl: 'https://codeforces.com',
  },
  atcoder: {
    id: 'atcoder',
    name: 'AtCoder',
    color: '#10B981', // Emerald
    textClass: 'text-emerald-600',
    bgClass: 'bg-emerald-50/70',
    borderClass: 'border-emerald-100',
    logo: '🎯',
    websiteUrl: 'https://atcoder.jp',
  },
  codechef: {
    id: 'codechef',
    name: 'CodeChef',
    color: '#F97316', // Orange
    textClass: 'text-orange-600',
    bgClass: 'bg-orange-50/70',
    borderClass: 'border-orange-100',
    logo: '👨‍🍳',
    websiteUrl: 'https://www.codechef.com',
  },
  leetcode: {
    id: 'leetcode',
    name: 'LeetCode',
    color: '#EAB308', // Amber/Yellow
    textClass: 'text-amber-600',
    bgClass: 'bg-amber-50/70',
    borderClass: 'border-amber-100',
    logo: '💡',
    websiteUrl: 'https://leetcode.com',
  },
  toph: {
    id: 'toph',
    name: 'Toph',
    color: '#06B6D4', // Cyan
    textClass: 'text-cyan-600',
    bgClass: 'bg-cyan-50/70',
    borderClass: 'border-cyan-100',
    logo: '⚡',
    websiteUrl: 'https://toph.co',
  },
  hackerrank: {
    id: 'hackerrank',
    name: 'HackerRank',
    color: '#22C55E', // Green
    textClass: 'text-green-600',
    bgClass: 'bg-green-50/70',
    borderClass: 'border-green-100',
    logo: '💻',
    websiteUrl: 'https://www.hackerrank.com',
  },
  others: {
    id: 'others',
    name: 'Others',
    color: '#8B5CF6', // Violet
    textClass: 'text-violet-600',
    bgClass: 'bg-violet-50/70',
    borderClass: 'border-violet-100',
    logo: '🌐',
    websiteUrl: 'https://github.com',
  },
};

// Generates high quality realistic contests around the current date to keep the dashboard and calendar dynamic.
export function generateDynamicContests(): Contest[] {
  const baseDate = new Date();
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const day = baseDate.getDate();

  // Helper to construct exact ISO string relative to current month/day
  const relativeDateISO = (dayOffset: number, hour: number, minute: number = 0) => {
    const d = new Date(year, month, day + dayOffset, hour, minute);
    return d.toISOString();
  };

  return [
    {
      id: 'cf-958',
      title: 'Codeforces Round 958 (Div. 2)',
      platform: 'codeforces',
      startTime: relativeDateISO(0, 20, 0), // Today at 8:00 PM
      durationSeconds: 7200, // 2 hours
      url: 'https://codeforces.com/contests',
      tag: 'Div. 2',
      registered: true,
      bookmarked: true,
      reminderActive: true,
    },
    {
      id: 'atcoder-393',
      title: 'AtCoder Beginner Contest 393',
      platform: 'atcoder',
      startTime: relativeDateISO(1, 15, 0), // Tomorrow at 3:00 PM
      durationSeconds: 6000, // 1 hr 40 min
      url: 'https://atcoder.jp/contests/',
      tag: 'Rated',
      registered: false,
      bookmarked: false,
      reminderActive: false,
    },
    {
      id: 'codechef-161',
      title: 'CodeChef Starters 161',
      platform: 'codechef',
      startTime: relativeDateISO(2, 18, 30), // In 2 days at 6:30 PM
      durationSeconds: 9000, // 2.5 hours
      url: 'https://www.codechef.com/contests',
      tag: 'Starters',
      registered: false,
      bookmarked: false,
      reminderActive: false,
    },
    {
      id: 'toph-305',
      title: 'Toph Weekly Challenge 305',
      platform: 'toph',
      startTime: relativeDateISO(3, 19, 0), // In 3 days at 7:00 PM
      durationSeconds: 10800, // 3 hours
      url: 'https://toph.co/contests',
      tag: 'Rated',
      registered: false,
      bookmarked: true,
      reminderActive: false,
    },
    {
      id: 'hackerrank-201',
      title: 'HackerRank Weekly Contest 201',
      platform: 'hackerrank',
      startTime: relativeDateISO(4, 21, 30), // In 4 days at 9:30 PM
      durationSeconds: 14400, // 4 hours
      url: 'https://www.hackerrank.com/contests',
      tag: 'Practice',
      registered: false,
      bookmarked: false,
      reminderActive: false,
    },
    {
      id: 'leetcode-385',
      title: 'LeetCode Weekly Contest 385',
      platform: 'leetcode',
      startTime: relativeDateISO(5, 9, 30), // In 5 days at 9:30 AM
      durationSeconds: 5400, // 1.5 hours
      url: 'https://leetcode.com/contest',
      tag: 'Rated',
      registered: false,
      bookmarked: false,
      reminderActive: false,
    },
    {
      id: 'cf-957',
      title: 'Codeforces Round 957 (Div. 3)',
      platform: 'codeforces',
      startTime: relativeDateISO(-2, 17, 35), // 2 days ago
      durationSeconds: 7200,
      url: 'https://codeforces.com/contests',
      tag: 'Div. 3',
      registered: true,
      bookmarked: false,
    },
    {
      id: 'atcoder-392',
      title: 'AtCoder Regular Contest 392',
      platform: 'atcoder',
      startTime: relativeDateISO(-4, 20, 0), // 4 days ago
      durationSeconds: 7200,
      url: 'https://atcoder.jp/contests/',
      tag: 'Regular',
      registered: true,
      bookmarked: false,
    },
    // Future ones for Calendar mapping
    {
      id: 'cf-959',
      title: 'Codeforces Round 959 (Div. 1 + Div. 2)',
      platform: 'codeforces',
      startTime: relativeDateISO(7, 18, 0),
      durationSeconds: 7200,
      url: 'https://codeforces.com/contests',
      tag: 'Div. 1 & 2',
      registered: false,
      bookmarked: false,
    },
    {
      id: 'atcoder-394',
      title: 'AtCoder Beginner Contest 394',
      platform: 'atcoder',
      startTime: relativeDateISO(8, 15, 0),
      durationSeconds: 6000,
      url: 'https://atcoder.jp/contests/',
      tag: 'Rated',
    },
    {
      id: 'codechef-162',
      title: 'CodeChef Starters 162',
      platform: 'codechef',
      startTime: relativeDateISO(9, 18, 30),
      durationSeconds: 9000,
      url: 'https://www.codechef.com/contests',
      tag: 'Starters',
    },
    {
      id: 'leetcode-386',
      title: 'LeetCode Biweekly Contest 386',
      platform: 'leetcode',
      startTime: relativeDateISO(11, 22, 30),
      durationSeconds: 5400,
      url: 'https://leetcode.com/contest',
      tag: 'Rated',
    },
    {
      id: 'toph-306',
      title: 'Toph Monthly Marathon 306',
      platform: 'toph',
      startTime: relativeDateISO(14, 10, 0),
      durationSeconds: 86400, // 24 hours
      url: 'https://toph.co/contests',
      tag: 'Marathon',
    }
  ];
}

export const INITIAL_PROFILE: UserProfile = {
  name: 'Ismail',
  email: 'iammdismail0@gmail.com',
  avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150',
  handle_cf: 'ismail_cp',
  handle_atcoder: 'ismail_atc',
  handle_codechef: 'ismail_chef',
  handle_leetcode: 'ismail_lc',
  timezone: 'Asia/Dhaka', // (GMT+6)
  proPlan: false,
  streakDays: 7,
  notificationSound: 'chime',
  calendarSyncInterval: 'hourly',
  calendarReminderOffset: '1h',
  calendarPlatforms: {
    codeforces: true,
    leetcode: true,
    atcoder: true,
    codechef: true,
  }
};

export const INITIAL_NOTES: Note[] = [
  {
    id: 'note-1',
    title: 'Codeforces Speed Run Tips',
    content: `### Strategy for Div. 2 Contests
1. **First 15 mins**: Read and solve problem A and B quickly. Avoid overthinking; check bounds for corner cases.
2. **Implementation Check**: For problem C, verify if greedy or binary search applies. Avoid long simulations.
3. **Data Structures**: Keep custom templates for Segment Tree, DSU, and Fast I/O ready in the notes tab.
4. **Common Mistakes**:
   - Forgetting 64-bit integer overflow (\`long long\` in C++).
   - Infinite loops on small boundary sizes.
   - Slow I/O in Java/C++.`,
    contestId: 'cf-958',
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'note-2',
    title: 'AtCoder ABC Preparation Sheet',
    content: `### Key Topics for ABC D & E
- **Dynamic Programming**: Knapsack, bitmask DP, digit DP.
- **Graph Theory**: Dijkstra's, Floyd-Warshall, tree diameter, DFS traversal trees.
- **Math**: Sieve, modular inverse, matrix exponentiation, GCD/LCM properties.

Remember that AtCoder problems are highly logical and have beautiful, clean solutions. Read closely.`,
    updatedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
  }
];
