import React, { useState } from 'react';
import {
  CONCEPT_PUZZLES,
  PUZZLE_TYPES,
  getDailyPuzzle,
} from '../../data/conceptPuzzles';
import {
  getDailyPuzzleStatus,
  markDailyPuzzleCompleted,
  getTodayIsoDate,
  addRecentResult,
  incrementCompletedGamesCount,
  recordLevelChallengeAccuracy,
} from '../../services/storageService';
import { ANALYTICS_EVENTS, trackEvent } from '../../services/analyticsService';
import { ErrorRetryCard } from '../common/ErrorRetryCard';
import './games.css';

export function ConceptDetective({
  selectedLevel = 'beginner',
  onExitToHub,
  simulateLoadError = false,
  onClearLoadError,
}) {
  const dailyPuzzle = getDailyPuzzle(getTodayIsoDate());
  const [dailyStatus, setDailyStatus] = useState(() => getDailyPuzzleStatus());
  const [phase, setPhase] = useState('select'); // select | instructions | play | summary
  const [activePuzzle, setActivePuzzle] = useState(dailyPuzzle);
  const [isDailyAttempt, setIsDailyAttempt] = useState(true);

  // Puzzle-specific states
  const [revealedClues, setRevealedClues] = useState(1);
  const [selectedOption, setSelectedOption] = useState(null);

  // Match the Concept states
  const [selectedLeftId, setSelectedLeftId] = useState(null);
  const [matchedPairs, setMatchedPairs] = useState({}); // leftId -> rightText

  // Spot the Mistake state
  const [selectedSegmentId, setSelectedSegmentId] = useState(null);

  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const openPuzzle = (puzzle, asDaily) => {
    setActivePuzzle(puzzle);
    setIsDailyAttempt(asDaily);
    setRevealedClues(1);
    setSelectedOption(null);
    setSelectedLeftId(null);
    setMatchedPairs({});
    setSelectedSegmentId(null);
    setSubmitted(false);
    setIsCorrect(false);
    setPhase('instructions');
  };

  const startPuzzle = () => {
    trackEvent(ANALYTICS_EVENTS.GAME_STARTED, {
      game_id: 'concept_detective',
      puzzle_id: activePuzzle.id,
    });
    setPhase('play');
  };

  const handleSubmitPuzzle = () => {
    if (submitted) return;

    let correct = false;
    if (
      activePuzzle.type === PUZZLE_TYPES.FIND_THE_CLUE ||
      activePuzzle.type === PUZZLE_TYPES.COMPLETE_THE_SEQUENCE
    ) {
      if (selectedOption === null) return;
      correct = selectedOption === activePuzzle.correctIndex;
    } else if (activePuzzle.type === PUZZLE_TYPES.SPOT_THE_MISTAKE) {
      if (!selectedSegmentId) return;
      correct = selectedSegmentId === activePuzzle.incorrectSegmentId;
    } else if (activePuzzle.type === PUZZLE_TYPES.MATCH_THE_CONCEPT) {
      if (Object.keys(matchedPairs).length < activePuzzle.pairs.length) return;
      correct = activePuzzle.pairs.every(
        (pair) => matchedPairs[pair.id] === pair.right
      );
    }

    setSubmitted(true);
    setIsCorrect(correct);

    if (isDailyAttempt) {
      const updated = markDailyPuzzleCompleted(activePuzzle.id);
      setDailyStatus(updated);
    }

    addRecentResult({
      game: 'concept_detective',
      score: correct ? 25 : 10,
      outcome: correct ? 'solved' : 'reviewed',
    });
    incrementCompletedGamesCount();
    recordLevelChallengeAccuracy(selectedLevel, correct ? 100 : 0);

    trackEvent(ANALYTICS_EVENTS.QUESTIONS_ATTEMPTED, {
      game_id: 'concept_detective',
      count: 1,
      correct_count: correct ? 1 : 0,
    });
    trackEvent(ANALYTICS_EVENTS.EXPLANATIONS_VIEWED, {
      game_id: 'concept_detective',
      question_or_puzzle_id: activePuzzle.id,
    });
    trackEvent(ANALYTICS_EVENTS.GAME_COMPLETED, {
      game_id: 'concept_detective',
      score: correct ? 25 : 10,
    });
  };

  const handleMatchRightTap = (rightText) => {
    if (submitted || !selectedLeftId) return;
    setMatchedPairs((prev) => {
      const next = { ...prev };
      // Remove rightText if previously assigned to another left item
      Object.keys(next).forEach((k) => {
        if (next[k] === rightText) delete next[k];
      });
      next[selectedLeftId] = rightText;
      return next;
    });
    setSelectedLeftId(null);
  };

  if (simulateLoadError) {
    return (
      <div className="np-game-shell">
        <ErrorRetryCard
          title="Couldn't load this puzzle"
          onRetry={onClearLoadError}
          onBackToHub={onExitToHub}
        />
      </div>
    );
  }

  if (phase === 'select') {
    return (
      <div className="np-game-shell">
        <div className="np-card np-game-card-panel">
          <div className="np-game-badge-row">
            <span className="np-pill">
              {dailyStatus.completed ? 'Today’s Daily Puzzle Completed' : 'Daily Puzzle'}
            </span>
            <span className="np-pill">{dailyPuzzle.estimatedMinutes} min</span>
          </div>
          <h2 style={{ margin: '0 0 6px', fontSize: '19px' }}>{dailyPuzzle.title}</h2>
          <p style={{ margin: '0 0 12px', fontSize: '13px', color: 'var(--np-text-secondary)' }}>
            {dailyPuzzle.typeLabel} &bull;{' '}
            {dailyStatus.completed
              ? 'You have already solved today’s daily puzzle. Review it or try a practice puzzle below.'
              : dailyPuzzle.prompt}
          </p>
          <button
            type="button"
            className="np-btn np-btn-primary"
            style={{ width: '100%' }}
            onClick={() => openPuzzle(dailyPuzzle, true)}
          >
            {dailyStatus.completed ? 'Review / Replay Daily Puzzle' : 'Start Daily Puzzle'}
          </button>
        </div>

        <div className="np-card np-game-card-panel">
          <h3 style={{ margin: '0 0 10px', fontSize: '15px' }}>Practice Other Puzzle Types</h3>
          <div className="np-options-list">
            {CONCEPT_PUZZLES.filter((p) => p.id !== dailyPuzzle.id).slice(0, 4).map((p) => (
              <button
                key={p.id}
                type="button"
                className="np-option-btn"
                onClick={() => openPuzzle(p, false)}
              >
                <div>
                  <div style={{ fontSize: '11px', color: 'var(--np-game-cd)', fontWeight: 700 }}>
                    {p.typeLabel}
                  </div>
                  <div>{p.title}</div>
                </div>
                <span style={{ color: 'var(--np-text-muted)' }}>&rsaquo;</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'instructions') {
    return (
      <div className="np-game-shell">
        <div className="np-card np-game-card-panel">
          <div className="np-game-badge-row">
            <span className="np-pill">{activePuzzle.typeLabel}</span>
            <span className="np-pill">{activePuzzle.estimatedMinutes} min</span>
          </div>
          <h2 style={{ margin: '0 0 8px', fontSize: '20px' }}>{activePuzzle.title}</h2>
          <p style={{ margin: '0 0 16px', fontSize: '14px', color: 'var(--np-text-secondary)', lineHeight: 1.5 }}>
            {activePuzzle.prompt}
          </p>
          <button type="button" className="np-btn np-btn-primary" style={{ width: '100%' }} onClick={startPuzzle}>
            Begin Puzzle
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    return (
      <div className="np-game-shell">
        <div className="np-card np-game-card-panel" style={{ textAlign: 'center' }}>
          <span className="np-pill">{isDailyAttempt ? 'Daily Completion' : 'Practice Complete'}</span>
          <h2 style={{ margin: '10px 0 6px', fontSize: '20px' }}>
            {isCorrect ? 'Concept Cracked!' : 'Concept Reviewed!'}
          </h2>
          <p style={{ margin: '0 0 14px', fontSize: '13px', color: 'var(--np-text-secondary)' }}>
            {activePuzzle.explanation}
          </p>
          <div className="np-actions-stack">
            <button
              type="button"
              className="np-btn np-btn-primary"
              onClick={() => {
                trackEvent(ANALYTICS_EVENTS.REPLAY_STARTED, { game_id: 'concept_detective' });
                setPhase('select');
              }}
            >
              Try Another Puzzle
            </button>
            <button type="button" className="np-btn np-btn-outline" onClick={onExitToHub}>
              Back to Play &amp; Learn
            </button>
          </div>
        </div>
      </div>
    );
  }

  const canSubmit =
    activePuzzle.type === PUZZLE_TYPES.FIND_THE_CLUE ||
    activePuzzle.type === PUZZLE_TYPES.COMPLETE_THE_SEQUENCE
      ? selectedOption !== null
      : activePuzzle.type === PUZZLE_TYPES.SPOT_THE_MISTAKE
      ? Boolean(selectedSegmentId)
      : Object.keys(matchedPairs).length === activePuzzle.pairs.length;

  return (
    <div className="np-game-shell">
      <div className="np-card np-game-card-panel">
        <div className="np-game-badge-row">
          <span className="np-pill">{activePuzzle.typeLabel}</span>
          <span className="np-pill">{activePuzzle.estimatedMinutes} min</span>
        </div>

        <h3 className="np-question-text">{activePuzzle.title}</h3>

        {/* A. Find the Clue */}
        {activePuzzle.type === PUZZLE_TYPES.FIND_THE_CLUE && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
              {activePuzzle.clues.slice(0, revealedClues).map((clue, i) => (
                <div key={clue} className="np-clue-item">
                  <strong>Clue {i + 1}:</strong> {clue}
                </div>
              ))}
            </div>
            {!submitted && revealedClues < activePuzzle.clues.length && (
              <button
                type="button"
                className="np-btn np-btn-outline"
                style={{ width: '100%', marginBottom: '12px' }}
                onClick={() => setRevealedClues((c) => c + 1)}
              >
                Reveal Next Clue ({revealedClues}/{activePuzzle.clues.length})
              </button>
            )}
            <div className="np-options-list">
              {activePuzzle.options.map((opt, idx) => {
                let cls = 'np-option-btn';
                if (submitted) {
                  if (idx === activePuzzle.correctIndex) cls += ' is-correct';
                  else if (idx === selectedOption) cls += ' is-incorrect';
                } else if (idx === selectedOption) {
                  cls += ' is-selected';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    className={cls}
                    disabled={submitted}
                    onClick={() => setSelectedOption(idx)}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {/* B. Match the Concept */}
        {activePuzzle.type === PUZZLE_TYPES.MATCH_THE_CONCEPT && (
          <div className="np-match-grid">
            <div className="np-match-col">
              {activePuzzle.pairs.map((pair) => {
                const isSelected = selectedLeftId === pair.id;
                const pairedVal = matchedPairs[pair.id];
                return (
                  <button
                    key={pair.id}
                    type="button"
                    className={`np-match-tile ${isSelected ? 'is-selected' : ''} ${pairedVal ? 'is-paired' : ''}`}
                    disabled={submitted}
                    onClick={() => setSelectedLeftId(pair.id)}
                  >
                    <div>{pair.left}</div>
                    {pairedVal && (
                      <div style={{ fontSize: '11px', color: 'var(--np-game-cd)', marginTop: '3px' }}>
                        &rarr; {pairedVal}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="np-match-col">
              {[...activePuzzle.pairs]
                .sort((a, b) => a.right.localeCompare(b.right))
                .map((pair) => {
                  const isAssigned = Object.values(matchedPairs).includes(pair.right);
                  return (
                    <button
                      key={pair.right}
                      type="button"
                      className={`np-match-tile ${isAssigned ? 'is-paired' : ''}`}
                      disabled={submitted}
                      onClick={() => handleMatchRightTap(pair.right)}
                    >
                      {pair.right}
                    </button>
                  );
                })}
            </div>
          </div>
        )}

        {/* C. Spot the Mistake */}
        {activePuzzle.type === PUZZLE_TYPES.SPOT_THE_MISTAKE && (
          <div className="np-segment-wrap">
            {activePuzzle.segments.map((seg) => {
              let cls = 'np-segment-btn';
              if (submitted) {
                if (seg.id === activePuzzle.incorrectSegmentId) cls += ' is-correct';
                else if (seg.id === selectedSegmentId) cls += ' is-incorrect';
              } else if (seg.id === selectedSegmentId) {
                cls += ' is-selected';
              }
              return (
                <button
                  key={seg.id}
                  type="button"
                  className={cls}
                  disabled={submitted}
                  onClick={() => setSelectedSegmentId(seg.id)}
                >
                  {seg.text}
                </button>
              );
            })}
          </div>
        )}

        {/* D. Complete the Sequence */}
        {activePuzzle.type === PUZZLE_TYPES.COMPLETE_THE_SEQUENCE && (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
              {activePuzzle.steps.map((step) => (
                <div
                  key={step.label}
                  className="np-clue-item"
                  style={
                    step.isMissing
                      ? { borderStyle: 'dashed', borderColor: 'var(--np-primary)', fontWeight: 700 }
                      : undefined
                  }
                >
                  {step.label}
                </div>
              ))}
            </div>
            <div className="np-options-list">
              {activePuzzle.options.map((opt, idx) => {
                let cls = 'np-option-btn';
                if (submitted) {
                  if (idx === activePuzzle.correctIndex) cls += ' is-correct';
                  else if (idx === selectedOption) cls += ' is-incorrect';
                } else if (idx === selectedOption) {
                  cls += ' is-selected';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    className={cls}
                    disabled={submitted}
                    onClick={() => setSelectedOption(idx)}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </>
        )}

        {submitted && (
          <>
            <div className={`np-feedback-banner ${isCorrect ? 'is-correct' : 'is-incorrect'}`} style={{ marginTop: '12px' }}>
              {isCorrect ? 'Correct! Well reasoned.' : 'Not quite — check the concept below.'}
            </div>
            <div className="np-explanation-box">
              <strong>Concept Explanation:</strong> {activePuzzle.explanation}
            </div>
          </>
        )}

        <div className="np-actions-stack">
          {!submitted ? (
            <button
              type="button"
              className="np-btn np-btn-primary"
              disabled={!canSubmit}
              onClick={handleSubmitPuzzle}
            >
              Check Answer
            </button>
          ) : (
            <button
              type="button"
              className="np-btn np-btn-primary"
              onClick={() => setPhase('summary')}
            >
              Continue
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
