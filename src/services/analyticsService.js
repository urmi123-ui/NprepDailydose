import { readStorage, writeStorage, getTodayIsoDate } from './storageService';

const MAX_STORED_EVENTS = 100;

export const ANALYTICS_EVENTS = {
  GAMES_HUB_VIEWED: 'games_hub_viewed',
  GAME_SELECTED: 'game_selected',
  GAME_STARTED: 'game_started',
  GAME_COMPLETED: 'game_completed',
  QUESTIONS_ATTEMPTED: 'questions_attempted',
  EXPLANATIONS_VIEWED: 'explanations_viewed',
  REPLAY_STARTED: 'replay_started',
  RETURN_TO_GAMES_HUB: 'return_to_games_hub',
};

/**
 * Logs client-side Play & Learn engagement events.
 * Note: A game_started event alone is not counted as meaningful engagement.
 */
export function trackEvent(eventName, payload = {}) {
  const events = readStorage('analyticsEvents', []);
  const entry = {
    event: eventName,
    date: getTodayIsoDate(),
    timestamp: new Date().toISOString(),
    ...payload,
  };
  const updated = [entry, ...events].slice(0, MAX_STORED_EVENTS);
  writeStorage('analyticsEvents', updated);
  return entry;
}

export function getAnalyticsEvents() {
  return readStorage('analyticsEvents', []);
}

export function getDistinctGameActiveDays() {
  const events = getAnalyticsEvents();
  const meaningfulDays = new Set(
    events
      .filter(
        (e) =>
          e.event === ANALYTICS_EVENTS.GAME_COMPLETED ||
          e.event === ANALYTICS_EVENTS.QUESTIONS_ATTEMPTED
      )
      .map((e) => e.date)
  );
  return meaningfulDays.size;
}
