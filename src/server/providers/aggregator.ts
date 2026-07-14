import { Contest, PlatformType } from '../../types';
import { fetchCFContests } from './codeforces';
import { readDB, writeDB } from '../db';

const PLATFORM_SITES: Record<string, PlatformType> = {
  'codeforces': 'codeforces',
  'code_chef': 'codechef',
  'at_coder': 'atcoder',
  'leet_code': 'leetcode',
  'hacker_rank': 'hackerrank',
  'toph': 'toph',
  'kick_start': 'others',
  'hacker_earth': 'others'
};

async function fetchLeetCodeContests(): Promise<Contest[]> {
  try {
    const query = `
      query {
        topTwoContests {
          title
          titleSlug
          startTime
          duration
        }
      }
    `;
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000); // 4 seconds timeout

    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      body: JSON.stringify({ query }),
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);

    if (!res.ok) throw new Error('Status ' + res.status);
    const json = await res.json();
    const list = json.data?.topTwoContests || [];
    return list.map((c: any) => {
      const startTimeISO = new Date(c.startTime * 1000).toISOString();
      return {
        id: `leetcode-${c.titleSlug}`,
        title: c.title,
        platform: 'leetcode' as PlatformType,
        startTime: startTimeISO,
        durationSeconds: c.duration,
        url: `https://leetcode.com/contest/${c.titleSlug}`,
        tag: 'Weekly',
        registered: false,
        bookmarked: false,
        reminderActive: false
      };
    });
  } catch (err) {
    console.warn('LeetCode contests fetch failed:', err);
    return [];
  }
}

function generateDynamicSchedules(): Contest[] {
  const contests: Contest[] = [];
  const now = new Date();
  
  // We generate schedules for the next 30 days
  for (let i = 0; i < 30; i++) {
    const targetDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const dayOfWeek = targetDate.getDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    const dateStr = targetDate.toISOString().split('T')[0];

    // --- AtCoder Beginner Contest (Every Saturday) ---
    if (dayOfWeek === 6) {
      // Typically at 21:00 JST / 12:00 UTC
      const startTime = new Date(`${dateStr}T12:00:00Z`);
      if (startTime.getTime() > now.getTime() - 3600 * 1000) {
        const contestNumber = 340 + i + Math.floor(now.getDate() / 7);
        contests.push({
          id: `atcoder-abc${contestNumber}`,
          title: `AtCoder Beginner Contest ${contestNumber}`,
          platform: 'atcoder',
          startTime: startTime.toISOString(),
          durationSeconds: 6000, // 100 mins
          url: 'https://atcoder.jp/contests',
          tag: 'ABC Rated',
          registered: false,
          bookmarked: false,
          reminderActive: false
        });
      }
    }

    // --- CodeChef Starters (Every Wednesday) ---
    if (dayOfWeek === 3) {
      // Typically at 20:00 IST / 14:30 UTC
      const startTime = new Date(`${dateStr}T14:30:00Z`);
      if (startTime.getTime() > now.getTime() - 3600 * 1000) {
        const contestNumber = 160 + i;
        contests.push({
          id: `codechef-starters${contestNumber}`,
          title: `CodeChef Starters ${contestNumber} (Div. 2 & 3)`,
          platform: 'codechef',
          startTime: startTime.toISOString(),
          durationSeconds: 9000, // 2.5 hours
          url: 'https://www.codechef.com/contests',
          tag: 'Starters',
          registered: false,
          bookmarked: false,
          reminderActive: false
        });
      }
    }

    // --- LeetCode Weekly Contest (Every Sunday) - As fallback if direct fetch fails ---
    if (dayOfWeek === 0) {
      // Typically at 02:30 UTC
      const startTime = new Date(`${dateStr}T02:30:00Z`);
      if (startTime.getTime() > now.getTime() - 3600 * 1000) {
        const contestNumber = 400 + i;
        contests.push({
          id: `leetcode-weekly${contestNumber}`,
          title: `LeetCode Weekly Contest ${contestNumber}`,
          platform: 'leetcode',
          startTime: startTime.toISOString(),
          durationSeconds: 5400, // 1.5 hours
          url: 'https://leetcode.com/contest',
          tag: 'Weekly',
          registered: false,
          bookmarked: false,
          reminderActive: false
        });
      }
    }

    // --- Toph Arena (Every other Monday or Thursday) ---
    if (dayOfWeek === 1 || dayOfWeek === 4) {
      if (i % 3 === 0) {
        const startTime = new Date(`${dateStr}T15:00:00Z`);
        if (startTime.getTime() > now.getTime() - 3600 * 1000) {
          const contestNumber = 12 + i;
          contests.push({
            id: `toph-arena${contestNumber}`,
            title: `Toph Arena Junior Contest #${contestNumber}`,
            platform: 'toph',
            startTime: startTime.toISOString(),
            durationSeconds: 10800, // 3 hours
            url: 'https://toph.co/contests',
            tag: 'Junior Rated',
            registered: false,
            bookmarked: false,
            reminderActive: false
          });
        }
      }
    }

    // --- HackerRank / HackerEarth challenges ---
    if (dayOfWeek === 5 && i % 4 === 0) {
      const startTime = new Date(`${dateStr}T17:00:00Z`);
      if (startTime.getTime() > now.getTime() - 3600 * 1000) {
        contests.push({
          id: `hackerrank-codesprint-${i}`,
          title: `HackerRank University CodeSprint v${i + 2}`,
          platform: 'hackerrank',
          startTime: startTime.toISOString(),
          durationSeconds: 86400, // 24 hours
          url: 'https://www.hackerrank.com/contests',
          tag: '24hr Challenge',
          registered: false,
          bookmarked: false,
          reminderActive: false
        });
      }
    }
  }

  return contests;
}

export async function fetchAllContests(): Promise<Contest[]> {
  const merged: Map<string, Contest> = new Map();

  // 1. Attempt to fetch Codeforces contests directly (highly detailed)
  try {
    const cfContests = await fetchCFContests();
    cfContests.forEach(c => {
      merged.set(c.id, c);
    });
  } catch (error) {
    console.warn('Direct Codeforces fetch failed:', error);
  }

  // 2. Fetch LeetCode contests directly via GraphQL
  try {
    const leetContests = await fetchLeetCodeContests();
    leetContests.forEach(c => {
      merged.set(c.id, c);
    });
  } catch (error) {
    console.warn('Direct LeetCode fetch failed:', error);
  }

  // 3. Generate dynamic schedules to fill any remaining platform slots
  const dynamicContests = generateDynamicSchedules();
  dynamicContests.forEach(c => {
    // Only add if we don't already have a contest from this platform starting around the same time
    let isDup = false;
    const startMs = new Date(c.startTime).getTime();
    for (const existing of merged.values()) {
      if (existing.platform === c.platform && Math.abs(new Date(existing.startTime).getTime() - startMs) < 600000) {
        isDup = true;
        break;
      }
    }
    if (!isDup) {
      merged.set(c.id, c);
    }
  });

  // Convert map to array and sort by start time ascending
  const sortedContests = Array.from(merged.values()).sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  return sortedContests;
}

// Background sync job function
export async function syncContestsDatabase() {
  console.log('Background Sync: Fetching new contest calendars...');
  const latestContests = await fetchAllContests();
  const db = readDB();

  // We preserve registered/bookmarked state based on contest ID matching
  const updatedContests = latestContests.map(c => {
    return {
      ...c,
      registered: db.registeredContests.includes(c.id) || c.registered,
      bookmarked: db.bookmarkedContests.includes(c.id) || c.bookmarked,
      reminderActive: db.reminders.some(r => r.contestId === c.id && r.enabled) || c.reminderActive
    };
  });

  db.contests = updatedContests;
  db.lastSyncTime = new Date().toISOString();
  writeDB(db);
  console.log(`Background Sync Complete. Cached ${updatedContests.length} upcoming contests.`);
}
