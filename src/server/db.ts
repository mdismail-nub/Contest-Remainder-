import fs from 'fs';
import path from 'path';
import { UserProfile, Contest, Note, ReminderSetting } from '../types';

export interface NotificationItem {
  id: string;
  text: string;
  time: string;
  read: boolean;
}

export interface DBData {
  user: UserProfile;
  contests: Contest[];
  reminders: ReminderSetting[];
  notes: Note[];
  registeredContests: string[]; // Contest IDs
  bookmarkedContests: string[]; // Contest IDs
  notifications: NotificationItem[];
  lastSyncTime: string;
  subscribers: string[];
}

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'db.json');

const DEFAULT_USER: UserProfile = {
  name: 'Md. Ismail',
  email: 'iammdismail0@gmail.com',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
  handle_cf: 'tourist', // Default to a legendary handle for gorgeous live stats demonstration!
  handle_atcoder: 'chokudai', // Default to legendary AtCoder founder
  handle_codechef: 'gennady.korotkevich',
  handle_leetcode: 'neal_wu',
  timezone: 'Asia/Dhaka',
  proPlan: true,
  streakDays: 14,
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

function ensureDbExists() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    const initialData: DBData = {
      user: DEFAULT_USER,
      contests: [],
      reminders: [],
      notes: [
        {
          id: 'note-1',
          title: 'Graph Theory Practice',
          content: 'Focus on practicing Flow algorithms (Dinic, Edmonds-Karp) and bipartite matching for upcoming division contests.',
          updatedAt: new Date().toISOString()
        }
      ],
      registeredContests: [],
      bookmarkedContests: [],
      notifications: [
        { id: 'notif-1', text: 'Welcome to ContestPulse! Add your platform handles in Settings to fetch real stats.', time: new Date().toISOString(), read: false }
      ],
      lastSyncTime: '',
      subscribers: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

export function readDB(): DBData {
  ensureDbExists();
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error reading file database:', error);
    // Return a default memory state
    return {
      user: DEFAULT_USER,
      contests: [],
      reminders: [],
      notes: [],
      registeredContests: [],
      bookmarkedContests: [],
      notifications: [],
      lastSyncTime: '',
      subscribers: []
    };
  }
}

export function writeDB(data: DBData): void {
  ensureDbExists();
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error writing file database:', error);
  }
}

export function updateUserProfile(profile: Partial<UserProfile>): UserProfile {
  const db = readDB();
  db.user = { ...db.user, ...profile };
  writeDB(db);
  return db.user;
}
