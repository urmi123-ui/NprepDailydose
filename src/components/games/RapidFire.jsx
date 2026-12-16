import React, { useState, useEffect } from 'react';
import { getShuffledMcqs } from '../../data/nursingMcqs';
import {
  getRapidFireBestScore,
  setRapidFireBestScore,
  addRecentResult,
  setInterruptedSession,
  clearInterruptedSession,
  incrementCompletedGamesCount,
  recordLevelChallengeAccuracy,
} from '../../services/storageService';
import { ANALYTICS_EVENTS, trackEvent } from '../../services/analyticsService';
import { ErrorRetryCard } from '../common/ErrorRetryCard';
import './games.css';

const SESSION_SECONDS = 60; // 1 minute
const TOTAL_QUESTIONS = 20;
const POINTS_PER_CORRECT = 10;

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function RapidFire({
  selectedLevel = 'beginner',
  onExitToHub,
  isOffline = false,
  simulateLoadError = false,
  onClearLoadError,
  resumeData = null,
}) {
  const [phase, setPhase] = useState(() => (resumeData ? 'active' : 'rules')); // rules | active | summary
  const [questions, setQuestions] = useState(() => (resumeData ? getShuffledMcqs(20, selectedLevel) : []));
  const [qIndex, setQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(SESSION_SECONDS);
  const [score, setScore] = useState(() => resumeData?.score || 0);
  const [attempted, setAttempted] = useState(() => resumeData?.attempted || 0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [isLocked, setIsLocked] = useState(false);
  const [previousBest, setPreviousBest] = useState(() => getRapidFireBestScore());
  const [isNewBest, setIsNewBest] = useState(false);

  const currentQuestion = questions[qIndex] || null;

  const startChallenge = () => {
    const deck = getShuffledMcqs(TOTAL_QUESTIONS, selectedLevel);
    setQuestions(deck);
    setQIndex(0);
    setTimeLeft(SESSION_SECONDS);
    setScore(0);
    setAttempted(0);
    setCorrectCount(0);
    setStreak(0);
    setSelectedIdx(null);
    setIsLocked(false);
    setPreviousBest(getRapidFireBestScore());
    setIsNewBest(false);
    setPhase('active');
    trackEvent(ANALYTICS_EVENTS.GAME_STARTED, { game_id: 'rapid_fire' });
  };

  useEffect(() => {
    if (phase !== 'active' || isOffline || simulateLoadError) return undefined;
    if (timeLeft <= 0) {
      finishSession(score, attempted, correctCount);
      return undefined;
    }
    const t = window.setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [phase, timeLeft, isOffline, simulateLoadError]);

  // Save interrupted session periodically during active play
  useEffect(() => {
    if (phase === 'active' && attempted > 0) {
      setInterruptedSession({
        gameId: 'rapid_fire',
        gameTitle: 'Rapid Fire',
        score,
        attempted,
      });
    }
  }, [phase, score, attempted]);

  const finishSession = (finalScore, finalAttempted, finalCorrect) => {
    clearInterruptedSession();
    const prev = getRapidFireBestScore();
    setPreviousBest(prev);
    if (prev === null || finalScore > prev) {
      setRapidFireBestScore(finalScore);
      setIsNewBest(prev !== null && finalScore > prev);
    }
    addRecentResult({ game: 'rapid_fire', score: finalScore, outcome: 'completed' });
    incrementCompletedGamesCount();
    recordLevelChallengeAccuracy(
      selectedLevel,
      finalAttempted > 0 ? Math.round((finalCorrect / finalAttempted) * 100) : 0
    );
    trackEvent(ANALYTICS_EVENTS.QUESTIONS_ATTEMPTED, {
      game_id: 'rapid_fire',
      count: finalAttempted,
      correct_count: finalCorrect,
    });
    trackEvent(ANALYTICS_EVENTS.GAME_COMPLETED, {
      game_id: 'rapid_fire',
      score: finalScore,
    });
    setPhase('summary');
  };

  const handleSelectOption = (idx) => {
    if (isLocked || phase !== 'active' || !currentQuestion) return;
    setIsLocked(true);
    setSelectedIdx(idx);

    const isCorrect = idx === currentQuestion.correctIndex;
    const nextScore = isCorrect ? score + POINTS_PER_CORRECT : score;
    const nextAttempted = attempted + 1;
    const nextCorrect = isCorrect ? correctCount + 1 : correctCount;

    setScore(nextScore);
    setAttempted(nextAttempted);
    setCorrectCount(nextCorrect);
    setStreak(isCorrect ? streak + 1 : 0);

    window.setTimeout(() => {
      setSelectedIdx(null);
      setIsLocked(false);
      if (qIndex + 1 >= TOTAL_QUESTIONS) {
        finishSession(nextScore, nextAttempted, nextCorrect);
      } else {
        setQIndex((i) => i + 1);
      }
    }, 900);
  };

  if (phase === 'rules') {
    return (
      <div className="np-game-shell">
        <div className="np-card np-game-card-panel">
          <div className="np-game-badge-row">
            <span className="np-pill">Solo Timed Sprint</span>
            <span className="np-pill">1:00 &bull; 20 Qs</span>
          </div>
          <h2 style={{ margin: '0 0 8px', fontSize: '20px' }}>Rapid Fire</h2>
          <p style={{ margin: '0 0 12px', fontSize: '14px', color: 'var(--np-text-secondary)', lineHeight: 1.5 }}>
            Answer up to <strong>20 nursing questions</strong> within <strong>1 minute</strong>. Each correct answer earns <strong>+{POINTS_PER_CORRECT} pts</strong>; incorrect answers earn 0 pts.
          </p>
          <div className="np-card" style={{ padding: '12px', background: 'var(--np-surface-muted)', marginBottom: '14px', fontSize: '13px' }}>
            {previousBest !== null
              ? `Your current Personal Best: ${previousBest} pts`
              : 'No best score yet — Set your record!'}
          </div>
          <button type="button" className="np-btn np-btn-primary" style={{ width: '100%' }} onClick={startChallenge}>
            Start 1-Minute Challenge
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    return (
      <div className="np-game-shell">
        <div className="np-card np-game-card-panel" style={{ textAlign: 'center' }}>
          <span className="np-pill">Time&apos;s Up!</span>
          <div className="np-summary-score">{score} pts</div>

          {previousBest === null && (
            <div className="np-feedback-banner is-correct">
              First Attempt — Personal Best set to {score} pts!
            </div>
          )}
          {isNewBest && (
            <div className="np-feedback-banner is-correct">
              New Personal Best! (+{score - previousBest} pts above previous record)
            </div>
          )}
          {score === 0 && (
            <p style={{ fontSize: '13px', color: 'var(--np-text-secondary)' }}>
              Every attempt builds exam readiness. Try another sprint to set your score!
            </p>
          )}

          <div className="np-versus-bar" style={{ marginTop: '8px' }}>
            <div className="np-player-box">
              <span className="np-player-label">Attempted</span>
              <span className="np-player-score">{attempted}</span>
            </div>
            <span className="np-vs-badge">STATS</span>
            <div className="np-player-box is-right">
              <span className="np-player-label">Correct</span>
              <span className="np-player-score">{correctCount}</span>
            </div>
          </div>

          <div className="np-actions-stack">
            <button
              type="button"
              className="np-btn np-btn-primary"
              onClick={() => {
                trackEvent(ANALYTICS_EVENTS.REPLAY_STARTED, { game_id: 'rapid_fire' });
                startChallenge();
              }}
            >
              Replay Rapid Fire
            </button>
            <button type="button" className="np-btn np-btn-outline" onClick={onExitToHub}>
              Back to Play &amp; Learn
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
          <span className="np-player-label">Score</span>
          <span className="np-player-score">{score}</span>
        </div>
        <span className={`np-pill is-timer ${timeLeft <= 15 ? 'is-warning' : ''}`}>
          {formatTime(timeLeft)}
        </span>
        <div className="np-player-box is-right">
          <span className="np-player-label">Streak</span>
          <span className="np-player-score">{streak}</span>
        </div>
      </div>

      {timeLeft <= 15 && (
        <div className="np-feedback-banner is-info">
          Final {timeLeft}s! Keep going!
        </div>
      )}

      {simulateLoadError && phase === 'active' ? (
        <ErrorRetryCard
          onRetry={onClearLoadError}
          onBackToHub={onExitToHub}
        />
      ) : (
        currentQuestion && (
        <div className="np-card np-game-card-panel">
          <div className="np-game-badge-row">
            <span className="np-question-subject">{currentQuestion.subject}</span>
            <span className="np-pill">Q {attempted + 1}/{TOTAL_QUESTIONS}</span>
          </div>

          <h3 className="np-question-text">{currentQuestion.questionText}</h3>

          {selectedIdx !== null && (
            <div className={`np-feedback-banner ${selectedIdx === currentQuestion.correctIndex ? 'is-correct' : 'is-incorrect'}`}>
              {selectedIdx === currentQuestion.correctIndex
                ? `Correct! +${POINTS_PER_CORRECT} pts`
                : `Incorrect — Answer: ${currentQuestion.options[currentQuestion.correctIndex]}`}
            </div>
          )}

          <div className="np-options-list">
            {currentQuestion.options.map((opt, idx) => {
              let cls = 'np-option-btn';
              if (selectedIdx !== null) {
                if (idx === currentQuestion.correctIndex) cls += ' is-correct';
                else if (idx === selectedIdx) cls += ' is-incorrect';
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

          <div className="np-actions-stack">
            <button
              type="button"
              className="np-btn np-btn-ghost"
              onClick={() => finishSession(score, attempted, correctCount)}
            >
              Finish Early &amp; See Summary
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
