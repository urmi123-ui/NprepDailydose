import { generateOpponentId } from './identityService';

/**
 * Simulates matchmaking for Fastest Finger First and Head-to-Head Showdown.
 * No real multiplayer backend is used or implied.
 */
export function startSimulatedMatchmaking({
  playerId,
  simulateNoOpponent = false,
  delayMs = 1800,
  onFound,
  onTimeout,
}) {
  let cancelled = false;

  const timer = window.setTimeout(() => {
    if (cancelled) return;
    if (simulateNoOpponent) {
      onTimeout?.();
      return;
    }
    const opponentId = generateOpponentId(playerId);
    onFound?.({ opponentId });
  }, simulateNoOpponent ? 3200 : delayMs);

  return () => {
    cancelled = true;
    window.clearTimeout(timer);
  };
}

/**
 * Generates a simulated opponent's answer timing and correctness for a single question.
 */
export function simulateOpponentQuestionTurn({
  minDelayMs = 2200,
  maxDelayMs = 6800,
  accuracyRate = 0.65,
  simulateDisconnect = false,
}) {
  const willDisconnect = simulateDisconnect;
  const responseTimeMs = Math.floor(
    minDelayMs + Math.random() * (maxDelayMs - minDelayMs)
  );
  const isCorrect = Math.random() < accuracyRate;
  return {
    willDisconnect,
    responseTimeMs,
    isCorrect,
  };
}

/**
 * Decides whether a simulated opponent activates their single Double Points power-up
 * during a 10-question Head-to-Head Showdown.
 */
export function shouldOpponentUseDoublePoints(questionIndex, alreadyUsed) {
  if (alreadyUsed) return false;
  if (questionIndex === 9) return true;
  return questionIndex >= 4 && Math.random() < 0.35;
}
