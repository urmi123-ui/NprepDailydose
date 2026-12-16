import { readStorage, writeStorage } from './storageService';

const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789';

function createAnonymousId() {
  const digits = String(Math.floor(1000 + Math.random() * 9000));
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += LETTERS[Math.floor(Math.random() * LETTERS.length)];
  }
  return `${digits}${suffix}`;
}

/**
 * Returns a consistent anonymous player ID for the user across the prototype session.
 * Never stores or exposes personal names, emails, or phone numbers.
 */
export function getOrCreatePlayerId() {
  const existing = readStorage('playerId', null);
  if (existing && typeof existing === 'string') {
    return existing;
  }
  const freshId = createAnonymousId();
  writeStorage('playerId', freshId);
  return freshId;
}

/**
 * Generates an anonymous opponent ID for simulated multiplayer modes.
 */
export function generateOpponentId(excludeId = '') {
  let candidate = createAnonymousId();
  while (candidate === excludeId) {
    candidate = createAnonymousId();
  }
  return candidate;
}
