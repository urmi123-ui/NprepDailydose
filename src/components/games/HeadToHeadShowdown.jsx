import React, { useState, useEffect, useRef } from 'react';
import { getShuffledMcqs } from '../../data/nursingMcqs';
import {
  startSimulatedMatchmaking,
  simulateOpponentQuestionTurn,
  shouldOpponentUseDoublePoints,
} from '../../services/matchmakingService';
import {
  addRecentResult,
  incrementCompletedGamesCount,
  recordLevelChallengeAccuracy,
} from '../../services/storageService';
import { ANALYTICS_EVENTS, trackEvent } from '../../services/analyticsService';
import { ErrorRetryCard } from '../common/ErrorRetryCard';
import './games.css';

const TOTAL_QUESTIONS = 10;
const BASE_POINTS = 10;
const QUESTION_SECONDS = 15;

export function HeadToHeadShowdown({
  playerId,
  selectedLevel = 'beginner',
  onExitToHub,
  onSwitchToSolo,
  isOffline = false,
  simulateLoadError = false,
  onClearLoadError,
  simulateDisconnect = false,
}) {
  const [phase, setPhase] = useState('intro'); // intro | matchmaking | no_opponent | versus | gameplay | reveal | winner
  const [questions, setQuestions] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [opponentId, setOpponentId] = useState('');
  const [timeLeft, setTimeLeft] = useState(QUESTION_SECONDS);
  const [playerScore, setPlayerScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [opponentScore, setOpponentScore] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [isLocked, setIsLocked] = useState(false);

  // Single-use Double Points power-up
  const [doublePointsUsed, setDoublePointsUsed] = useState(false);
  const [doublePointsActiveThisQ, setDoublePointsActiveThisQ] = useState(false);
  const [opponentDoubleUsed, setOpponentDoubleUsed] = useState(false);
  const [roundResult, setRoundResult] = useState(null);

  const cancelMatchRef = useRef(null);
  const currentQuestion = questions[qIndex] || null;

  useEffect(() => {
    return () => cancelMatchRef.current?.();
  }, []);

  const beginMatchmaking = () => {
    setQuestions(getShuffledMcqs(TOTAL_QUESTIONS, selectedLevel));
    setQIndex(0);
    setPlayerScore(0);
    setCorrectCount(0);
    setOpponentScore(0);
    setDoublePointsUsed(false);
    setDoublePointsActiveThisQ(false);
    setOpponentDoubleUsed(false);
    setPhase('matchmaking');

    cancelMatchRef.current?.();
    cancelMatchRef.current = startSimulatedMatchmaking({
      playerId,
      onFound: ({ opponentId: oppId }) => {
        setOpponentId(oppId);
        setPhase('versus');
        trackEvent(ANALYTICS_EVENTS.GAME_STARTED, { game_id: 'head_to_head' });
      },
      onTimeout: () => setPhase('no_opponent'),
    });
  };

  useEffect(() => {
    if (phase !== 'versus') return undefined;
    const t = window.setTimeout(() => {
      setSelectedIdx(null);
      setIsLocked(false);
      setTimeLeft(QUESTION_SECONDS);
      setPhase('gameplay');
    }, 1500);
    return () => window.clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'gameplay' || isOffline || simulateLoadError) return undefined;
    if (timeLeft <= 0) {
      resolveQuestion(null);
      return undefined;
    }
    const t = window.setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [phase, timeLeft]);

  const handleToggleDoublePoints = () => {
    if (doublePointsUsed || isLocked || phase !== 'gameplay') return;
    setDoublePointsActiveThisQ((prev) => !prev);
  };

  const resolveQuestion = (chosenIdx) => {
    if (isLocked || !currentQuestion) return;
    setIsLocked(true);
    setSelectedIdx(chosenIdx);

    const pCorrect = chosenIdx === currentQuestion.correctIndex;
    const usedDoubleNow = doublePointsActiveThisQ && !doublePointsUsed;
    if (usedDoubleNow) {
      setDoublePointsUsed(true);
    }

    const pPts = pCorrect ? (usedDoubleNow ? BASE_POINTS * 2 : BASE_POINTS) : 0;

    const oppTurn = simulateOpponentQuestionTurn({
      accuracyRate: 0.6,
      simulateDisconnect,
    });
    if (oppTurn.willDisconnect) {
      setPhase('disconnected');
      return;
    }
    const oppUsesDouble = shouldOpponentUseDoublePoints(qIndex, opponentDoubleUsed);
    if (oppUsesDouble) {
      setOpponentDoubleUsed(true);
    }
    const oPts = oppTurn.isCorrect
      ? oppUsesDouble
        ? BASE_POINTS * 2
        : BASE_POINTS
      : 0;

    setPlayerScore((s) => s + pPts);
    if (pCorrect) {
      setCorrectCount((c) => c + 1);
    }
    setOpponentScore((s) => s + oPts);
    setRoundResult({
      pCorrect,
      pPts,
      oPts,
      oppCorrect: oppTurn.isCorrect,
      usedDoubleNow,
    });

    trackEvent(ANALYTICS_EVENTS.QUESTIONS_ATTEMPTED, {
      game_id: 'head_to_head',
      count: 1,
      correct_count: pCorrect ? 1 : 0,
    });
    trackEvent(ANALYTICS_EVENTS.EXPLANATIONS_VIEWED, {
      game_id: 'head_to_head',
      question_or_puzzle_id: currentQuestion.id,
    });
    setPhase('reveal');
  };

  const handleNext = () => {
    if (qIndex + 1 < questions.length) {
      setQIndex((i) => i + 1);
      setSelectedIdx(null);
      setIsLocked(false);
      setDoublePointsActiveThisQ(false);
      setTimeLeft(QUESTION_SECONDS);
      setPhase('gameplay');
    } else {
      const outcome =
        playerScore > opponentScore ? 'win' : playerScore < opponentScore ? 'loss' : 'tie';
      addRecentResult({ game: 'head_to_head', score: playerScore, outcome });
      incrementCompletedGamesCount();
      recordLevelChallengeAccuracy(
        selectedLevel,
        Math.round((correctCount / TOTAL_QUESTIONS) * 100)
      );
      trackEvent(ANALYTICS_EVENTS.GAME_COMPLETED, {
        game_id: 'head_to_head',
        score: playerScore,
      });
      setPhase('winner');
    }
  };

  if (phase === 'intro') {
    return (
      <div className="np-game-shell">
        <div className="np-card np-game-card-panel">
          <div className="np-game-badge-row">
            <span className="np-pill">Competition + Strategy</span>
            <span className="np-pill">10 Questions</span>
          </div>
          <h2 style={{ margin: '0 0 8px', fontSize: '20px' }}>Head-to-Head Showdown</h2>
          <p style={{ margin: '0 0 14px', fontSize: '14px', color: 'var(--np-text-secondary)', lineHeight: 1.5 }}>
            Both players answer the same <strong>10 questions</strong> in identical order. You get <strong>one Double Points</strong> power-up per match—choose wisely when to activate it!
          </p>
          <button type="button" className="np-btn np-btn-primary" style={{ width: '100%' }} onClick={beginMatchmaking}>
            Find Opponent
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'matchmaking') {
    return (
      <div className="np-game-shell">
        <div className="np-card np-game-card-panel" style={{ textAlign: 'center', padding: '28px 18px' }}>
          <div className="np-pill" style={{ marginBottom: '12px' }}>Matching...</div>
          <h3 style={{ margin: '0 0 6px' }}>Finding a Showdown Opponent</h3>
          <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--np-text-secondary)' }}>
            Pairing anonymous ID {playerId} for a 10-question match.
          </p>
          <button
            type="button"
            className="np-btn np-btn-outline"
            onClick={() => {
              cancelMatchRef.current?.();
              setPhase('intro');
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'no_opponent') {
    return (
      <div className="np-game-shell">
        <div className="np-card np-game-card-panel" style={{ textAlign: 'center' }}>
          <h3 style={{ margin: '0 0 6px' }}>No opponent available right now</h3>
          <div className="np-actions-stack">
            <button type="button" className="np-btn np-btn-primary" onClick={beginMatchmaking}>
              Retry Matchmaking
            </button>
            <button type="button" className="np-btn np-btn-outline" onClick={onSwitchToSolo}>
              Try Solo Mode (Rapid Fire)
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'versus') {
    return (
      <div className="np-game-shell">
        <div className="np-card np-game-card-panel" style={{ textAlign: 'center', padding: '24px 16px' }}>
          <span className="np-pill">You&apos;re matched!</span>
          <div className="np-versus-bar" style={{ marginTop: '14px' }}>
            <div className="np-player-box" style={{ alignItems: 'center' }}>
              <div className="np-avatar-circle is-you" aria-hidden="true">👩‍⚕️</div>
              <span className="np-player-label">You</span>
              <strong style={{ fontSize: '12px' }}>{playerId}</strong>
            </div>
            <span className="np-vs-badge">VS</span>
            <div className="np-player-box" style={{ alignItems: 'center' }}>
              <div className="np-avatar-circle is-opp" aria-hidden="true">🧑‍⚕️</div>
              <span className="np-player-label">Opponent</span>
              <strong style={{ fontSize: '12px' }}>{opponentId}</strong>
            </div>
          </div>
          <p style={{ margin: '12px 0 0', fontSize: '12px', color: 'var(--np-text-secondary)' }}>
            10 nursing questions &bull; 1 Double Points boost each
          </p>
        </div>
      </div>
    );
  }

  if (phase === 'disconnected') {
    return (
      <div className="np-game-shell">
        <div className="np-card np-game-card-panel" style={{ textAlign: 'center' }}>
          <div className="np-feedback-banner is-info">Opponent ({opponentId}) disconnected</div>
          <p style={{ fontSize: '14px', color: 'var(--np-text-secondary)' }}>
            Your current score of <strong>{playerScore} pts</strong> is preserved.
          </p>
          <div className="np-actions-stack">
            <button type="button" className="np-btn np-btn-primary" onClick={beginMatchmaking}>
              Play New Match
            </button>
            <button type="button" className="np-btn np-btn-outline" onClick={onExitToHub}>
              Back to Play &amp; Learn
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'winner') {
    const maxPts = TOTAL_QUESTIONS * BASE_POINTS + BASE_POINTS;
    const youPct = Math.min(100, Math.round((playerScore / maxPts) * 100));
    const oppPct = Math.min(100, Math.round((opponentScore / maxPts) * 100));
    const headline =
      playerScore > opponentScore
        ? 'You Won! 🎉'
        : playerScore < opponentScore
        ? `Opponent (${opponentId}) won`
        : "It's a tie!";
    return (
      <div className="np-game-shell">
        <div className="np-card np-game-card-panel" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '42px', lineHeight: 1, marginBottom: '6px' }} aria-hidden="true">🏆</div>
          <h2 style={{ margin: '0 0 4px', fontSize: '20px' }}>{headline}</h2>
          <p style={{ margin: '0 0 12px', fontSize: '13px', color: 'var(--np-text-secondary)' }}>
            You scored {playerScore} pts &bull; {opponentId} scored {opponentScore} pts
          </p>
          <div className="np-score-bars">
            <div className="np-score-bar-row">
              <div className="np-score-bar-labels">
                <span>You ({playerId})</span>
                <span>{playerScore} pts</span>
              </div>
              <div className="np-bar-track">
                <div className="np-bar-fill is-you" style={{ width: `${youPct}%` }} />
              </div>
            </div>
            <div className="np-score-bar-row">
              <div className="np-score-bar-labels">
                <span>Opponent ({opponentId})</span>
                <span>{opponentScore} pts</span>
              </div>
              <div className="np-bar-track">
                <div className="np-bar-fill is-opp" style={{ width: `${oppPct}%` }} />
              </div>
            </div>
          </div>
          <div className="np-actions-stack">
            <button
              type="button"
              className="np-btn np-btn-primary"
              onClick={() => {
                trackEvent(ANALYTICS_EVENTS.REPLAY_STARTED, { game_id: 'head_to_head' });
                beginMatchmaking();
              }}
            >
              Rematch
            </button>
            <button type="button" className="np-btn np-btn-outline" onClick={onExitToHub}>
              Back to Daily Dose
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="np-game-shell">
      <div className="np-card np-versus-bar">
        <div className="np-player-box">
          <span className="np-player-label">You ({playerId})</span>
          <span className="np-player-score">{playerScore}</span>
        </div>
        <span className="np-vs-badge">Q {qIndex + 1}/{TOTAL_QUESTIONS}</span>
        <div className="np-player-box is-right">
          <span className="np-player-label">{opponentId}</span>
          <span className="np-player-score">{opponentScore}</span>
        </div>
      </div>

      {simulateLoadError ? (
        <ErrorRetryCard onRetry={onClearLoadError} onBackToHub={onExitToHub} />
      ) : (
        currentQuestion && (
        <div className="np-card np-game-card-panel">
          <div className="np-game-badge-row">
            <span className="np-question-subject">{currentQuestion.subject}</span>
            <span className={`np-pill is-timer ${timeLeft <= 5 ? 'is-warning' : ''}`}>
              {timeLeft}s
            </span>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <button
              type="button"
              className={`np-powerup-btn ${doublePointsActiveThisQ ? 'is-active' : ''}`}
              disabled={doublePointsUsed || isLocked || phase !== 'gameplay'}
              onClick={handleToggleDoublePoints}
            >
              {doublePointsUsed
                ? 'Double Points: Used'
                : doublePointsActiveThisQ
                ? 'Double Points ACTIVATED (2x this question!)'
                : 'Activate Double Points (1 per match)'}
            </button>
          </div>

          <h3 className="np-question-text">{currentQuestion.questionText}</h3>

          {phase === 'reveal' && roundResult && (
            <div className={`np-feedback-banner ${roundResult.pCorrect ? 'is-correct' : 'is-incorrect'}`}>
              {selectedIdx === null
                ? "Time's up! 0 pts"
                : roundResult.pCorrect
                ? `Correct! +${roundResult.pPts} pts${roundResult.usedDoubleNow ? ' (2x!)' : ''}`
                : 'Incorrect — 0 pts'}
              {' • '}Opponent {roundResult.oppCorrect ? `+${roundResult.oPts} pts` : '0 pts'}
            </div>
          )}

          <div className="np-options-list">
            {currentQuestion.options.map((opt, idx) => {
              let cls = 'np-option-btn';
              if (phase === 'reveal') {
                if (idx === currentQuestion.correctIndex) cls += ' is-correct';
                else if (idx === selectedIdx) cls += ' is-incorrect';
              } else if (idx === selectedIdx) {
                cls += ' is-selected';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  className={cls}
                  disabled={isLocked}
                  onClick={() => resolveQuestion(idx)}
                >
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {phase === 'reveal' && (
            <>
              <div className="np-explanation-box">
                <strong>Explanation:</strong> {currentQuestion.explanation}
              </div>
              <div className="np-actions-stack">
                <button type="button" className="np-btn np-btn-primary" onClick={handleNext}>
                  {qIndex + 1 < TOTAL_QUESTIONS ? 'Next Question' : 'See Final Winner'}
                </button>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
