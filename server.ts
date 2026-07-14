import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { readDB, writeDB, updateUserProfile } from './src/server/db';
import { fetchAllContests, syncContestsDatabase } from './src/server/providers/aggregator';
import { fetchCFUserProfile } from './src/server/providers/codeforces';
import { fetchLeetCodeProfile } from './src/server/providers/leetcode';
import { fetchCodeChefProfile } from './src/server/providers/codechef';
import { fetchAtCoderProfile } from './src/server/providers/atcoder';
import { Note, ReminderSetting } from './src/types';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware
  app.use(express.json());

  // Trigger initial database cache sync asynchronously so the server boots up instantly
  setTimeout(async () => {
    try {
      const db = readDB();
      if (db.contests.length === 0) {
        console.log('Database empty on boot, executing initial contest synchronization...');
        await syncContestsDatabase();
      }
    } catch (err) {
      console.error('Initial contest synchronization failed:', err);
    }
  }, 1000);

  // Set up background synchronization job (runs every 10 minutes)
  setInterval(async () => {
    try {
      await syncContestsDatabase();
    } catch (err) {
      console.error('Automated background sync failed:', err);
    }
  }, 10 * 60 * 1000);

  // ==========================================
  // API ROUTE HANDLERS
  // ==========================================

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // 1. Contests Endpoints
  app.get('/api/contests', (req, res) => {
    try {
      const db = readDB();
      res.json({
        contests: db.contests,
        lastSyncTime: db.lastSyncTime
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to read contests' });
    }
  });

  app.post('/api/contests/sync', async (req, res) => {
    try {
      await syncContestsDatabase();
      const db = readDB();
      res.json({
        success: true,
        contests: db.contests,
        lastSyncTime: db.lastSyncTime
      });
    } catch (error: any) {
      res.status(500).json({ success: false, error: error.message || 'Failed to sync contests' });
    }
  });

  // Toggle register status for a contest
  app.post('/api/contests/toggle-register', (req, res) => {
    const { contestId } = req.body;
    if (!contestId) return res.status(400).json({ error: 'contestId is required' });

    try {
      const db = readDB();
      const isRegistered = db.registeredContests.includes(contestId);
      
      if (isRegistered) {
        db.registeredContests = db.registeredContests.filter(id => id !== contestId);
      } else {
        db.registeredContests.push(contestId);
        
        // Add a success notification
        const contest = db.contests.find(c => c.id === contestId);
        if (contest) {
          db.notifications.unshift({
            id: `notif-${Date.now()}`,
            text: `Successfully registered for ${contest.title}!`,
            time: new Date().toISOString(),
            read: false
          });
        }
      }

      // Sync active state back into contest array
      db.contests = db.contests.map(c => {
        if (c.id === contestId) {
          return { ...c, registered: !isRegistered };
        }
        return c;
      });

      writeDB(db);
      res.json({ success: true, registered: !isRegistered, contests: db.contests });
    } catch (error) {
      res.status(500).json({ error: 'Failed to toggle register state' });
    }
  });

  // Toggle bookmark status for a contest
  app.post('/api/contests/toggle-bookmark', (req, res) => {
    const { contestId } = req.body;
    if (!contestId) return res.status(400).json({ error: 'contestId is required' });

    try {
      const db = readDB();
      const isBookmarked = db.bookmarkedContests.includes(contestId);
      
      if (isBookmarked) {
        db.bookmarkedContests = db.bookmarkedContests.filter(id => id !== contestId);
      } else {
        db.bookmarkedContests.push(contestId);
      }

      // Sync active state back into contest array
      db.contests = db.contests.map(c => {
        if (c.id === contestId) {
          return { ...c, bookmarked: !isBookmarked };
        }
        return c;
      });

      writeDB(db);
      res.json({ success: true, bookmarked: !isBookmarked, contests: db.contests });
    } catch (error) {
      res.status(500).json({ error: 'Failed to toggle bookmark state' });
    }
  });

  // 2. User Profile Endpoints
  app.get('/api/user/profile', (req, res) => {
    try {
      const db = readDB();
      res.json(db.user);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get user profile' });
    }
  });

  app.post('/api/user/profile', (req, res) => {
    try {
      const updated = updateUserProfile(req.body);
      res.json({ success: true, user: updated });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update user profile' });
    }
  });

  // 3. Dynamic Aggregated Statistics Endpoint (fetches real user stats from CF, LC, CC, AC)
  app.get('/api/user/stats', async (req, res) => {
    try {
      const db = readDB();
      const user = db.user;

      // Execute fetches in parallel for high speed performance
      const [cfStats, lcStats, ccStats, acStats] = await Promise.all([
        fetchCFUserProfile(user.handle_cf),
        fetchLeetCodeProfile(user.handle_leetcode),
        fetchCodeChefProfile(user.handle_codechef),
        fetchAtCoderProfile(user.handle_atcoder)
      ]);

      // Dynamic default metrics if some external profiles cannot be resolved or are empty
      const responsePayload = {
        platforms: {
          codeforces: cfStats,
          leetcode: lcStats,
          codechef: ccStats,
          atcoder: acStats
        },
        summary: {
          totalSolved: (cfStats?.solvedProblems || 0) + (lcStats?.solvedProblems || 0) + (ccStats?.solvedProblems || 0) + (acStats?.solvedProblems || 0),
          totalAttempted: (cfStats?.attemptedProblems || 0) + (lcStats?.attemptedProblems || 0) + (ccStats?.attemptedProblems || 0) + (acStats?.attemptedProblems || 0),
          streakDays: user.streakDays
        }
      };

      res.json(responsePayload);
    } catch (error) {
      console.error('Error computing dynamic statistics:', error);
      res.status(500).json({ error: 'Failed to fetch platform statistics' });
    }
  });

  // 4. Reminders Endpoints
  app.get('/api/reminders', (req, res) => {
    try {
      const db = readDB();
      res.json(db.reminders);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get reminders' });
    }
  });

  app.post('/api/reminders/toggle', (req, res) => {
    const { contestId, offsetMinutes, enabled } = req.body;
    if (!contestId || offsetMinutes === undefined) {
      return res.status(400).json({ error: 'contestId and offsetMinutes are required' });
    }

    try {
      const db = readDB();
      
      const existingIdx = db.reminders.findIndex(
        r => r.contestId === contestId && r.offsetMinutes === offsetMinutes
      );

      if (existingIdx !== -1) {
        db.reminders[existingIdx].enabled = enabled;
      } else {
        db.reminders.push({
          id: `rem-${Date.now()}`,
          contestId,
          offsetMinutes,
          enabled
        });
      }

      // Check if there are any active reminders left for this contest to update reminderActive flag on the Contest model
      const hasActive = db.reminders.some(r => r.contestId === contestId && r.enabled);
      db.contests = db.contests.map(c => {
        if (c.id === contestId) {
          return { ...c, reminderActive: hasActive };
        }
        return c;
      });

      writeDB(db);
      res.json({ success: true, reminders: db.reminders, contests: db.contests });
    } catch (error) {
      res.status(500).json({ error: 'Failed to toggle reminder' });
    }
  });

  // 5. Notes Endpoints
  app.get('/api/notes', (req, res) => {
    try {
      const db = readDB();
      res.json(db.notes);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch notes' });
    }
  });

  app.post('/api/notes', (req, res) => {
    const { id, title, content, contestId } = req.body;
    if (!title || !content) return res.status(400).json({ error: 'title and content are required' });

    try {
      const db = readDB();
      const nowISO = new Date().toISOString();

      if (id) {
        // Edit existing
        db.notes = db.notes.map(n => {
          if (n.id === id) {
            return { ...n, title, content, contestId, updatedAt: nowISO };
          }
          return n;
        });
      } else {
        // Create new
        const newNote: Note = {
          id: `note-${Date.now()}`,
          title,
          content,
          contestId,
          updatedAt: nowISO
        };
        db.notes.push(newNote);
      }

      writeDB(db);
      res.json({ success: true, notes: db.notes });
    } catch (error) {
      res.status(500).json({ error: 'Failed to save note' });
    }
  });

  app.delete('/api/notes/:id', (req, res) => {
    const { id } = req.params;
    if (!id) return res.status(400).json({ error: 'note ID is required' });

    try {
      const db = readDB();
      db.notes = db.notes.filter(n => n.id !== id);
      writeDB(db);
      res.json({ success: true, notes: db.notes });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete note' });
    }
  });

  // 6. Notifications Endpoints
  app.get('/api/notifications', (req, res) => {
    try {
      const db = readDB();
      res.json(db.notifications);
    } catch (error) {
      res.status(500).json({ error: 'Failed to get notifications' });
    }
  });

  app.post('/api/notifications/clear', (req, res) => {
    try {
      const db = readDB();
      db.notifications = db.notifications.map(n => ({ ...n, read: true }));
      writeDB(db);
      res.json({ success: true, notifications: db.notifications });
    } catch (error) {
      res.status(500).json({ error: 'Failed to clear notifications' });
    }
  });

  // 7. Email Collection Endpoint
  app.post('/api/collect-email', (req, res) => {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    try {
      const db = readDB();
      if (!db.subscribers) {
        db.subscribers = [];
      }
      if (!db.subscribers.includes(email)) {
        db.subscribers.push(email);
        writeDB(db);
      }
      res.json({ success: true, message: 'Email subscribed successfully!' });
    } catch (error) {
      res.status(500).json({ error: 'Failed to collect email' });
    }
  });


  // ==========================================
  // FRONTEND SERVER / VITE BINDINGS
  // ==========================================

  // Vite development middleware vs Static production serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Bind to 0.0.0.0 and Port 3000 as strictly required by platform guidelines
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ContestPulse custom server running on http://0.0.0.0:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();
