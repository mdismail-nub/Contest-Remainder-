import { Contest, PlatformType } from '../../types';

export interface CFSubmission {
  creationTimeSeconds: number;
  verdict?: string;
  programmingLanguage: string;
  problem: {
    contestId?: number;
    index: string;
    name: string;
    rating?: number;
    tags: string[];
  };
}

export interface CFUserProfile {
  username: string;
  currentRating: number;
  maxRating: number;
  rank: string;
  country: string;
  organization: string;
  avatar: string;
  solvedProblems: number;
  attemptedProblems: number;
  acceptanceRate: number;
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
  heatmap: Record<string, number>; // date YYYY-MM-DD -> count
}

export async function fetchCFContests(): Promise<Contest[]> {
  try {
    const res = await fetch('https://codeforces.com/api/contest.list?gym=false');
    const json = await res.json();
    if (json.status !== 'OK') throw new Error('Codeforces API error: ' + json.comment);

    const rawContests = json.result;
    const now = Date.now() / 1000;

    // We filter upcoming and active contests
    return rawContests
      .filter((c: any) => c.startTimeSeconds && c.phase !== 'FINISHED')
      .map((c: any) => {
        const startTimeISO = new Date(c.startTimeSeconds * 1000).toISOString();
        const durationSeconds = c.durationSeconds;
        return {
          id: `cf-${c.id}`,
          title: c.name,
          platform: 'codeforces' as PlatformType,
          startTime: startTimeISO,
          durationSeconds: durationSeconds,
          url: `https://codeforces.com/contest/${c.id}`,
          tag: c.type === 'CF' ? 'Rated' : 'Practice',
          registered: false,
          bookmarked: false,
          reminderActive: false
        };
      });
  } catch (error) {
    console.error('Codeforces fetch contests error:', error);
    return [];
  }
}

export async function fetchCFUserProfile(handle: string): Promise<CFUserProfile | null> {
  if (!handle || handle.trim() === '') return null;
  
  try {
    // 1. Fetch User Info
    const infoRes = await fetch(`https://codeforces.com/api/user.info?handles=${handle}`);
    const infoJson = await infoRes.json();
    if (infoJson.status !== 'OK') return null;
    const user = infoJson.result[0];

    // 2. Fetch User Status (Submissions)
    const statusRes = await fetch(`https://codeforces.com/api/user.status?handle=${handle}&from=1&count=1000`);
    const statusJson = await statusRes.json();
    let submissions: CFSubmission[] = [];
    if (statusJson.status === 'OK') {
      submissions = statusJson.result;
    }

    // 3. Fetch Rating History
    const ratingRes = await fetch(`https://codeforces.com/api/user.rating?handle=${handle}`);
    const ratingJson = await ratingRes.json();
    let ratingHistory: { date: string; rating: number }[] = [];
    if (ratingJson.status === 'OK') {
      ratingHistory = ratingJson.result.map((r: any) => ({
        date: new Date(r.ratingUpdateTimeSeconds * 1000).toISOString().split('T')[0],
        rating: r.newRating
      }));
    }

    // --- Compute stats dynamically from submissions ---
    const solvedSet = new Set<string>();
    const attemptedSet = new Set<string>();
    const difficultyMap: Record<string, Set<string>> = {
      'Easy (< 1200)': new Set(),
      'Medium (1200 - 1800)': new Set(),
      'Hard (> 1800)': new Set()
    };
    const topicMap: Record<string, number> = {};
    const languageMap: Record<string, number> = {};
    const heatmap: Record<string, number> = {};

    submissions.forEach((sub) => {
      const p = sub.problem;
      const probId = `${p.contestId || 0}-${p.index}`;
      attemptedSet.add(probId);

      // Heatmap (YYYY-MM-DD)
      const submissionDate = new Date(sub.creationTimeSeconds * 1000).toISOString().split('T')[0];
      heatmap[submissionDate] = (heatmap[submissionDate] || 0) + 1;

      if (sub.verdict === 'OK') {
        solvedSet.add(probId);

        // Difficulty Category
        const rating = p.rating || 1000;
        if (rating < 1200) {
          difficultyMap['Easy (< 1200)'].add(probId);
        } else if (rating <= 1800) {
          difficultyMap['Medium (1200 - 1800)'].add(probId);
        } else {
          difficultyMap['Hard (> 1800)'].add(probId);
        }

        // Topics (Tags)
        if (p.tags) {
          p.tags.forEach((tag) => {
            const prettyTag = tag.charAt(0).toUpperCase() + tag.slice(1);
            topicMap[prettyTag] = (topicMap[prettyTag] || 0) + 1;
          });
        }

        // Languages
        const lang = sub.programmingLanguage;
        languageMap[lang] = (languageMap[lang] || 0) + 1;
      }
    });

    const solvedCount = solvedSet.size;
    const attemptedCount = attemptedSet.size;
    const acRate = attemptedCount > 0 ? Math.round((solvedCount / attemptedCount) * 100) : 0;

    const difficultyStats = Object.keys(difficultyMap).map(diff => ({
      difficulty: diff,
      count: difficultyMap[diff].size
    }));

    const topicStats = Object.keys(topicMap)
      .map(topic => ({ topic, count: topicMap[topic] }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8); // Top 8 topics

    const languageStats = Object.keys(languageMap)
      .map(language => ({ language, count: languageMap[language] }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5); // Top 5 languages

    const recentSubmissions = submissions.slice(0, 10).map((sub, i) => ({
      id: `cf-sub-${i}`,
      problemName: sub.problem.name,
      verdict: sub.verdict === 'OK' ? 'Accepted' : (sub.verdict ? sub.verdict.replace(/_/g, ' ') : 'Wrong Answer'),
      language: sub.programmingLanguage,
      time: new Date(sub.creationTimeSeconds * 1000).toLocaleString()
    }));

    return {
      username: user.handle,
      currentRating: user.rating || 0,
      maxRating: user.maxRating || 0,
      rank: user.rank || 'Unrated',
      country: user.country || 'Global',
      organization: user.organization || 'Independent',
      avatar: user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
      solvedProblems: solvedCount,
      attemptedProblems: attemptedCount,
      acceptanceRate: acRate,
      difficultyStats,
      topicStats,
      languageStats,
      recentSubmissions,
      ratingHistory,
      heatmap
    };

  } catch (error) {
    console.error(`Error fetching Codeforces profile for ${handle}:`, error);
    return null;
  }
}
