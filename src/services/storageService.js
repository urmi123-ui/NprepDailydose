const MEMORY_STORE = new Map();

const DEFAULT_STATE = {
  playerId: null,
  journeyDay: 1,
  rapidFireBestScore: null,
  dailyPuzzleStatus: {
    date: null,
    completed: false,
    lastPuzzleId: null,
  },
  recentResults: [],
  interruptedSession: null,
  analyticsEvents: [],
};

function isLocalStorageAvailable() {
  try {
    const testKey = '__np_storage_test__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

const STORAGE_PREFIX = 'nprep_play_learn_';
const useLocalStorage = typeof window !== 'undefined' && isLocalStorageAvailable();

export function readStorage(key, fallback = null) {
  const fullKey = `${STORAGE_PREFIX}${key}`;
  try {
    if (useLocalStorage) {
      const raw = window.localStorage.getItem(fullKey);
      return raw !== null ? JSON.parse(raw) : fallback;
    }
    return MEMORY_STORE.has(fullKey) ? MEMORY_STORE.get(fullKey) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  const fullKey = `${STORAGE_PREFIX}${key}`;
  try {
    if (useLocalStorage) {
      window.localStorage.setItem(fullKey, JSON.stringify(value));
    } else {
      MEMORY_STORE.set(fullKey, value);
    }
  } catch {
    MEMORY_STORE.set(fullKey, value);
  }
}

export function removeStorage(key) {
  const fullKey = `${STORAGE_PREFIX}${key}`;
  try {
    if (useLocalStorage) {
      window.localStorage.removeItem(fullKey);
    }
    MEMORY_STORE.delete(fullKey);
  } catch {
    MEMORY_STORE.delete(fullKey);
  }
}

export function getTodayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

export function getRapidFireBestScore() {
  return readStorage('rapidFireBestScore', DEFAULT_STATE.rapidFireBestScore);
}

export function setRapidFireBestScore(score) {
  writeStorage('rapidFireBestScore', score);
}

export function getJourneyDay() {
  const day = readStorage('journeyDay', 1);
  return day >= 1 && day <= 7 ? day : 1;
}

export function setJourneyDay(day) {
  const clamped = Math.max(1, Math.min(7, Number(day) || 1));
  writeStorage('journeyDay', clamped);
  return clamped;
}

export function getDailyPuzzleStatus() {
  const today = getTodayIsoDate();
  const saved = readStorage('dailyPuzzleStatus', DEFAULT_STATE.dailyPuzzleStatus);
  if (!saved || saved.date !== today) {
    return { date: today, completed: false, lastPuzzleId: null };
  }
  return saved;
}

export function markDailyPuzzleCompleted(puzzleId) {
  const updated = {
    date: getTodayIsoDate(),
    completed: true,
    lastPuzzleId: puzzleId,
  };
  writeStorage('dailyPuzzleStatus', updated);
  return updated;
}

export function getRecentResults() {
  return readStorage('recentResults', []);
}

export function addRecentResult(result) {
  const existing = getRecentResults();
  const updated = [
    { ...result, timestamp: new Date().toISOString() },
    ...existing,
  ].slice(0, 15);
  writeStorage('recentResults', updated);
  return updated;
}

export function getInterruptedSession() {
  return readStorage('interruptedSession', null);
}

export function setInterruptedSession(session) {
  if (!session) {
    removeStorage('interruptedSession');
    return;
  }
  writeStorage('interruptedSession', {
    ...session,
    savedAt: new Date().toISOString(),
  });
}

export function clearInterruptedSession() {
  removeStorage('interruptedSession');
}

export function getCompletedGamesCount() {
  return readStorage('completedGamesCount', 0);
}

export function incrementCompletedGamesCount() {
  const next = getCompletedGamesCount() + 1;
  writeStorage('completedGamesCount', next);
  return next;
}

const EMPTY_LEVEL_PERFORMANCE = {
  beginner: { recentAccuracies: [] },
  intermediate: { recentAccuracies: [] },
  advanced: { recentAccuracies: [] },
};

export function getSelectedLevel() {
  return readStorage('selectedLevel', null);
}

export function setSelectedLevel(level) {
  if (level === 'beginner' || level === 'intermediate' || level === 'advanced') {
    writeStorage('selectedLevel', level);
    return level;
  }
  return null;
}

export function getLevelPerformance() {
  const saved = readStorage('levelPerformance', null);
  return {
    beginner: { recentAccuracies: saved?.beginner?.recentAccuracies || [] },
    intermediate: { recentAccuracies: saved?.intermediate?.recentAccuracies || [] },
    advanced: { recentAccuracies: saved?.advanced?.recentAccuracies || [] },
  };
}

export function recordLevelChallengeAccuracy(level, accuracyPct) {
  const target = level || 'beginner';
  const perf = getLevelPerformance();
  const clamped = Math.max(0, Math.min(100, Math.round(accuracyPct)));
  const prevList = perf[target]?.recentAccuracies || [];
  const updated = {
    ...perf,
    [target]: {
      recentAccuracies: [...prevList, clamped].slice(-10),
    },
  };
  writeStorage('levelPerformance', updated);
  return updated;
}

export function getLevelSuggestion(level, levelPerformance) {
  if (!level || !levelPerformance?.[level]) return null;
  const list = levelPerformance[level].recentAccuracies || [];
  if (list.length === 0) return null;

  if (list.length >= 3) {
    const last3 = list.slice(-3);
    const avg3 = last3.reduce((sum, v) => sum + v, 0) / 3;
    if (avg3 >= 80 && level === 'beginner') {
      return {
        type: 'upgrade',
        targetLevel: 'intermediate',
        avgAccuracy: Math.round(avg3),
        message: `You averaged ${Math.round(avg3)}% across your last 3 Beginner challenges! Want to try Intermediate?`,
      };
    }
    if (avg3 >= 80 && level === 'intermediate') {
      return {
        type: 'upgrade',
        targetLevel: 'advanced',
        avgAccuracy: Math.round(avg3),
        message: `You averaged ${Math.round(avg3)}% across your last 3 Intermediate challenges! Want to try Advanced?`,
      };
    }
  }

  const latest = list[list.length - 1];
  if (latest < 50) {
    return {
      type: 'practice',
      targetLevel: level,
      latestAccuracy: latest,
      message: `Your last accuracy was ${latest}% (below 50%). Revisit the explanations and keep practising this level.`,
    };
  }

  return null;
}
