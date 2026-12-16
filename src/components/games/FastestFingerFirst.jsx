import React, { useState, useEffect, useRef } from 'react';
import { getShuffledMcqs } from '../../data/nursingMcqs';
import {
  startSimulatedMatchmaking,
  simulateOpponentQuestionTurn,
} from '../../services/matchmakingService';
import {
  addRecentResult,
  incrementCompletedGamesCount,
  recordLevelChallengeAccuracy,
} from '../../services/storageService';
import { ANALYTICS_EVENTS, trackEvent } from '../../services/analyticsService';
import { ErrorRetryCard } from '../common/ErrorRetryCard';
import './games.css';

const TOTAL_ROUNDS = 10;
const QUESTION_TIME_SEC = 12;

export function FastestFingerFirst({
  playerId,
  selectedLevel = 'beginner',
  onExitToHub,
  onSwitchToSolo,
  isOffline = false,
  simulateLoadError = false,
  onClearLoadError,
  simulateDisconnect = false,
}) {
  const [phase, setPhase] = useState('intro'); // intro | matchmaking | no_opponent | match_found | countdown | live | waiting | reveal | disconnected | winner
  const [questions, setQuestions] = useState([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [opponentId, setOpponentId] = useState('');
  const [countdown, setCountdown] = useState(3);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_SEC);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [isLocked, setIsLocked] = useState(false);
  const [playerScore, setPlayerScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [opponentScore, setOpponentScore] = useState(0);
  const [roundOutcome, setRoundOutcome] = useState(null);

  const playerAnswerTimeRef = useRef(null);
  const opponentTurnRef = useRef(null);
  const cancelMatchRef = useRef(null);

  const currentQuestion = questions[roundIndex] || null;

  useEffect(() => {
    return () => {
      cancelMatchRef.current?.();
    };
  }, []);

  const beginMatchmaking = () => {
    setQuestions(getShuffledMcqs(TOTAL_ROUNDS, selectedLevel));
    setRoundIndex(0);
    setPlayerScore(0);
    setCorrectCount(0);
    setOpponentScore(0);
    setPhase('matchmaking');

    cancelMatchRef.current?.();
    cancelMatchRef.current = startSimulatedMatchmaking({
      playerId,
      simulateNoOpponent: false,
      onFound: ({ opponentId: oppId }) => {
        setOpponentId(oppId);
        setPhase('match_found');
        trackEvent(ANALYTICS_EVENTS.GAME_STARTED, { game_id: 'fastest_finger_first' });
      },
      onTimeout: () => {
        setPhase('no_opponent');
      },
    });
  };

  // Match found -> countdown
  useEffect(() => {
    if (phase !== 'match_found') return undefined;
    const t = window.setTimeout(() => {
      setCountdown(3);
      setPhase('countdown');
    }, 1200);
    return () => window.clearTimeout(t);
  }, [phase]);

  // Countdown 3-2-1 -> live question
  useEffect(() => {
    if (phase !== 'countdown') return undefined;
    if (countdown <= 0) {
      setSelectedIdx(null);
      setIsLocked(false);
      setTimeLeft(QUESTION_TIME_SEC);
      playerAnswerTimeRef.current = null;
      opponentTurnRef.current = simulateOpponentQuestionTurn({ simulateDisconnect });
      setPhase('live');
      return undefined;
    }
    const t = window.setTimeout(() => setCountdown((c) => c - 1), 700);
    return () => window.clearTimeout(t);
  }, [phase, countdown]);

  // Live question timer
  useEffect(() => {
    if ((phase !== 'live' && phase !== 'waiting') || isOffline || simulateLoadError) return undefined;
    if (timeLeft <= 0) {
      if (!isLocked) {
        setIsLocked(true);
      }
      finalizeRound(selectedIdx, QUESTION_TIME_SEC * 1000);
      return undefined;
    }
    const t = window.setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [phase, timeLeft]);

  // Opponent resolution when player is waiting
  useEffect(() => {
    if (phase !== 'waiting') return undefined;
    const opp = opponentTurnRef.current;
    const elapsedMs = (QUESTION_TIME_SEC - timeLeft) * 1000;
    const remainingOppMs = Math.max(400, (opp?.responseTimeMs || 3500) - elapsedMs);
    const t = window.setTimeout(() => {
      if (opp?.willDisconnect) {
        setPhase('disconnected');
        return;
      }
      finalizeRound(selectedIdx, playerAnswerTimeRef.current ?? elapsedMs);
    }, Math.min(remainingOppMs, 1500));
    return () => window.clearTimeout(t);
  }, [phase]);

  const finalizeRound = (chosenIdx, pTimeMs) => {
    if (!currentQuestion) return;
    const opp = opponentTurnRef.current || { isCorrect: false, responseTimeMs: 5000 };
    const pCorrect = chosenIdx === currentQuestion.correctIndex;
    const oppCorrect = opp.isCorrect;

    let pPts = 0;
    let oPts = 0;

    if (pCorrect && oppCorrect) {
      if (pTimeMs <= opp.responseTimeMs) {
        pPts = 20;
        oPts = 10;
      } else {
        pPts = 10;
        oPts = 20;
      }
    } else if (pCorrect) {
      pPts = 20;
    } else if (oppCorrect) {
      oPts = 20;
    }

    setPlayerScore((s) => s + pPts);
    if (pCorrect) {
      setCorrectCount((c) => c + 1);
    }
    setOpponentScore((s) => s + oPts);
    setRoundOutcome({ pCorrect, oppCorrect, pPts, oPts });
    trackEvent(ANALYTICS_EVENTS.QUESTIONS_ATTEMPTED, {
      game_id: 'fastest_finger_first',
      count: 1,
      correct_count: pCorrect ? 1 : 0,
    });
    trackEvent(ANALYTICS_EVENTS.EXPLANATIONS_VIEWED, {
      game_id: 'fastest_finger_first',
      question_or_puzzle_id: currentQuestion.id,
    });
    setPhase('reveal');
  };

  const handleSelectOption = (idx) => {
    if (isLocked || phase !== 'live') return;
    setIsLocked(true);
    setSelectedIdx(idx);
    const elapsedMs = (QUESTION_TIME_SEC - timeLeft) * 1000;
    playerAnswerTimeRef.current = elapsedMs;

    const opp = opponentTurnRef.current;
    if (opp && elapsedMs < opp.responseTimeMs) {
      setPhase('waiting');
    } else {
      finalizeRound(idx, elapsedMs);
    }
  };

  const handleNextRound = () => {
    if (roundIndex + 1 < questions.length) {
      setRoundIndex((i) => i + 1);
      setCountdown(2);
      setPhase('countdown');
    } else {
      const outcome =
        playerScore > opponentScore ? 'win' : playerScore < opponentScore ? 'loss' : 'tie';
      addRecentResult({ game: 'fastest_finger_first', score: playerScore, outcome });
      incrementCompletedGamesCount();
      recordLevelChallengeAccuracy(
        selectedLevel,
        Math.round((correctCount / TOTAL_ROUNDS) * 100)
      );
      trackEvent(ANALYTICS_EVENTS.GAME_COMPLETED, {
        game_id: 'fastest_finger_first',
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
            <span className="np-pill">Speed + Accuracy</span>
            <span className="np-pill">10 Questions</span>
          </div>
          <h2 style={{ margin: '0 0 8px', fontSize: '20px' }}>Fastest Finger First</h2>
          <p style={{ margin: '0 0 14px', fontSize: '14px', color: 'var(--np-text-secondary)', lineHeight: 1.5 }}>
            Compete across {TOTAL_ROUNDS} rapid nursing questions. Both players see the same question simultaneously—the faster correct answer earns <strong>20 pts</strong>, slower correct earns <strong>10 pts</strong>, and incorrect earns <strong>0 pts</strong>.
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
          <div className="np-pill" style={{ marginBottom: '12px' }}>Searching...</div>
          <h3 style={{ margin: '0 0 6px' }}>Finding an opponent</h3>
          <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--np-text-secondary)' }}>
            Matching your anonymous ID ({playerId}) for a {TOTAL_ROUNDS}-question duel.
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
          <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'var(--np-text-secondary)' }}>
            You can retry matchmaking or jump straight into a solo Rapid Fire sprint.
          </p>
          <div className="np-actions-stack">
            <button
              type="button"
              className="np-btn np-btn-primary"
              onClick={beginMatchmaking}
            >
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

  if (phase === 'match_found' || phase === 'countdown') {
    return (
      <div className="np-game-shell">
        <div className="np-card np-game-card-panel" style={{ textAlign: 'center', padding: '24px 16px' }}>
          <div className="np-pill" style={{ marginBottom: '12px' }}>
            {phase === 'match_found' ? "You're matched!" : `Round ${roundIndex + 1} of ${TOTAL_ROUNDS}`}
          </div>
          <div className="np-versus-bar">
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
          {phase === 'countdown' && (
            <div style={{ fontSize: '40px', fontWeight: 800, color: 'var(--np-game-fff)', marginTop: '10px' }}>
              {countdown > 0 ? countdown : 'GO!'}
            </div>
          )}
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
    const maxPts = TOTAL_ROUNDS * 20;
    const youPct = Math.min(100, Math.round((playerScore / maxPts) * 100));
    const oppPct = Math.min(100, Math.round((opponentScore / maxPts) * 100));
    const resultLabel =
      playerScore > opponentScore
        ? 'You Won! 🎉'
        : playerScore < opponentScore
        ? `Opponent (${opponentId}) edged ahead`
        : "It's a tie!";
    return (
      <div className="np-game-shell">
        <div className="np-card np-game-card-panel" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '42px', lineHeight: 1, marginBottom: '6px' }} aria-hidden="true">🏆</div>
          <h2 style={{ margin: '0 0 4px', fontSize: '20px' }}>{resultLabel}</h2>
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

          {playerScore === 0 && (
            <p style={{ margin: '10px 0 0', fontSize: '12px', color: 'var(--np-text-secondary)' }}>
              Every attempt builds exam readiness. Review explanations and try another round!
            </p>
          )}
          <div className="np-actions-stack">
            <button
              type="button"
              className="np-btn np-btn-primary"
              onClick={() => {
                trackEvent(ANALYTICS_EVENTS.REPLAY_STARTED, { game_id: 'fastest_finger_first' });
                beginMatchmaking();
              }}
            >
              Play Again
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
        <span className="np-vs-badge">Q {roundIndex + 1}/{TOTAL_ROUNDS}</span>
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
            <span className={`np-pill is-timer ${timeLeft <= 4 ? 'is-warning' : ''}`}>
              {timeLeft}s
            </span>
          </div>

          <h3 className="np-question-text">{currentQuestion.questionText}</h3>

          {phase === 'waiting' && (
            <div className="np-feedback-banner is-info">
              Answer submitted! Waiting for opponent ({opponentId})...
            </div>
          )}

          {phase === 'reveal' && roundOutcome && (
            <div className={`np-feedback-banner ${roundOutcome.pCorrect ? 'is-correct' : 'is-incorrect'}`}>
              {selectedIdx === null
                ? "Time's up! 0 pts"
                : roundOutcome.pCorrect
                ? `Correct! +${roundOutcome.pPts} pts`
                : 'Incorrect — 0 pts'}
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
                  onClick={() => handleSelectOption(idx)}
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
                <button type="button" className="np-btn np-btn-primary" onClick={handleNextRound}>
                  {roundIndex + 1 < TOTAL_ROUNDS ? 'Next Question' : 'See Final Winner'}
                </button>
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
