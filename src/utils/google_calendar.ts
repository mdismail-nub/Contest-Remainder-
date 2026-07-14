import { initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { Contest } from '../types';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
// Request Calendar Events scope
provider.addScope('https://www.googleapis.com/auth/calendar.events');

let isSigningIn = false;
let cachedAccessToken: string | null = null;

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to get access token from Firebase Auth');
    }

    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error('Sign in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logout = async () => {
  await auth.signOut();
  cachedAccessToken = null;
};

function toGoogleEventId(contestId: string): string {
  let hex = '';
  for (let i = 0; i < contestId.length; i++) {
    hex += contestId.charCodeAt(i).toString(16);
  }
  // Google Calendar event ID must be between 5 and 1024 characters, using base32hex (0-9, a-v)
  // Hex only contains 0-9 and a-f, so it's perfectly safe.
  return hex.padEnd(5, '0');
}

export async function syncContestsToGoogleCalendar(
  contests: Contest[],
  accessToken: string
): Promise<{ success: boolean; syncedCount: number; errors: string[] }> {
  let syncedCount = 0;
  const errors: string[] = [];

  for (const contest of contests) {
    const eventId = toGoogleEventId(contest.id);
    const startDateTime = new Date(contest.startTime).toISOString();
    const endDateTime = new Date(new Date(contest.startTime).getTime() + contest.durationSeconds * 1000).toISOString();

    const eventBody = {
      id: eventId,
      summary: `[${contest.platform.toUpperCase()}] ${contest.title}`,
      description: `Platform: ${contest.platform}\nDuration: ${Math.round(contest.durationSeconds / 60)} minutes\nRegister/Info: ${contest.url}\n\nSynced via ContestPulse`,
      start: {
        dateTime: startDateTime,
      },
      end: {
        dateTime: endDateTime,
      },
      source: {
        title: "ContestPulse",
        url: window.location.origin,
      }
    };

    try {
      // First try to POST (insert)
      const insertRes = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(eventBody)
      });

      if (insertRes.status === 409) {
        // Conflict -> Event already exists. Try to update it using PUT
        const updateRes = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${eventId}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(eventBody)
        });

        if (!updateRes.ok) {
          const errMsg = await updateRes.text();
          errors.push(`Failed to update ${contest.title}: ${errMsg}`);
        } else {
          syncedCount++;
        }
      } else if (!insertRes.ok) {
        const errMsg = await insertRes.text();
        errors.push(`Failed to insert ${contest.title}: ${errMsg}`);
      } else {
        syncedCount++;
      }
    } catch (err: any) {
      errors.push(`Network error syncing ${contest.title}: ${err?.message || err}`);
    }
  }

  return {
    success: errors.length === 0,
    syncedCount,
    errors
  };
}
