import React, { useState } from 'react';
import { SevenDayBanner } from './SevenDayBanner';
import { PerformanceSnapshot } from './PerformanceSnapshot';
import { getLevelSuggestion } from '../../services/storageService';
import './hub.css';

const LEVELS = [
  {
    id: 'beginner',
    label: 'Beginner',
    sub: 'Foundational nursing concepts',
    icon: '🌱',
  },
  {
    id: 'intermediate',
    label: 'Intermediate',
    sub: 'Clinical & exam-ready mix',
    icon: '👑',
  },
  {
    id: 'advanced',
    label: 'Advanced',
    sub: 'NORCET / AIIMS level',
    icon: '💎',
  },
];

const GAMES = [
  {
    id: 'fastest_finger_first',
    title: 'Fastest Finger First',
    tagline: 'Beat the clock. Beat your opponent.',
    duration: '10 Qs',
    icon: '⚔️',
    accentClass: 'is-fff',
  },
  {
    id: 'rapid_fire',
    title: 'Rapid Fire',
    tagline: '1 min • 20 nursing questions sprint.',
    duration: '1 min',
    icon: '⚡',
    accentClass: 'is-rf',
  },
  {
    id: 'head_to_head',
    title: 'Head-to-Head Showdown',
    tagline: 'Compete, strategise and win.',
    duration: '10 Qs',
    icon: '🎯',
    accentClass: 'is-h2h',
  },
];

export function GamesHub({
  selectedLevel,
  showLevelPicker,
  onRequestChangeLevel,
  onSelectLevel,
  levelPerformance,
  completedGamesCount,
  journeyDay,
  onSelectJourneyDay,
  rapidFireBest,
  activeDays,
  recentResults,
  interruptedSession,
  onResumeInterrupted,
  onDiscardInterrupted,
  onSelectGame,
  onPreviewNotification,
}) {
  const [dismissedSuggestionKey, setDismissedSuggestionKey] = useState(null);

  // Show Beginner / Intermediate / Advanced when clicking Daily Dose (or when user taps Change)
  if (!selectedLevel || showLevelPicker) {
    return (
      <div className="np-hub-stack">
        <section className="np-card np-first-level-card">
          <div className="np-first-level-badge">NPrep Daily Dose</div>
          <h1 className="np-hub-heading">Select Your Preparation Level</h1>
          <p className="np-hub-subheading">
            Choose where you want to start. You can switch anytime.
          </p>

          <div className="np-first-level-list">
            {LEVELS.map((lvl) => (
              <button
                key={lvl.id}
                type="button"
                className="np-card np-first-level-option"
                onClick={() => onSelectLevel(lvl.id)}
              >
                <span className="np-first-level-icon" aria-hidden="true">{lvl.icon}</span>
                <div style={{ flex: 1, textAlign: 'left' }}>
                  <div className="np-level-name" style={{ fontSize: '15px' }}>{lvl.label}</div>
                  <div className="np-level-sub" style={{ fontSize: '12px' }}>{lvl.sub}</div>
                </div>
                <span className="np-chevron" aria-hidden="true">&rsaquo;</span>
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  const suggestion = getLevelSuggestion(selectedLevel, levelPerformance);
  const suggestionKey = suggestion
    ? `${selectedLevel}-${suggestion.type}-${levelPerformance[selectedLevel]?.recentAccuracies?.length}`
    : null;
  const showSuggestion = suggestion && dismissedSuggestionKey !== suggestionKey;

  return (
    <div className="np-hub-stack">
      <section className="np-hub-hero">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
          <h1 className="np-hub-heading" style={{ margin: 0 }}>NPrep Daily Dose ⚡</h1>
          <button
            type="button"
            className="np-journey-notif-btn"
            onClick={onRequestChangeLevel}
            style={{ textTransform: 'capitalize' }}
          >
            {selectedLevel} &bull; Change
          </button>
        </div>
        <p className="np-hub-subheading" style={{ textAlign: 'left' }}>
          Challenge yourself with quick nursing exam games!
        </p>

        <div className="np-streak-strip">
          <div className="np-streak-item">
            <span className="np-streak-emoji" aria-hidden="true">🔥</span>
            <div>
              <div className="np-streak-label">Active Days</div>
              <div className="np-streak-val">{activeDays} {activeDays === 1 ? 'day' : 'days'}</div>
            </div>
          </div>
          <div className="np-streak-divider" />
          <div className="np-streak-item">
            <span className="np-streak-emoji" aria-hidden="true">⭐</span>
            <div>
              <div className="np-streak-label">Games Done</div>
              <div className="np-streak-val">{completedGamesCount} played</div>
            </div>
          </div>
        </div>
      </section>

      {showSuggestion && (
        <div
          className={`np-card np-suggestion-banner ${suggestion.type === 'upgrade' ? 'is-upgrade' : 'is-practice'}`}
          role="status"
          style={{ marginTop: 0 }}
        >
          <p className="np-suggestion-text">{suggestion.message}</p>
          <div className="np-suggestion-actions">
            {suggestion.type === 'upgrade' && (
              <button
                type="button"
                className="np-btn np-btn-primary"
                style={{ minHeight: '36px', padding: '6px 12px', fontSize: '12px' }}
                onClick={() => onSelectLevel(suggestion.targetLevel)}
              >
                Try {suggestion.targetLevel}
              </button>
            )}
            <button
              type="button"
              className="np-btn np-btn-outline"
              style={{ minHeight: '36px', padding: '6px 12px', fontSize: '12px' }}
              onClick={() => setDismissedSuggestionKey(suggestionKey)}
            >
              {suggestion.type === 'upgrade' ? `Stay on ${selectedLevel}` : 'Got it'}
            </button>
          </div>
        </div>
      )}

      {interruptedSession && (
        <section className="np-card np-resume-banner" role="region" aria-label="Resume interrupted game">
          <div>
            <div className="np-resume-title">Unfinished session saved</div>
            <div className="np-resume-sub">
              Pick up where you left off in {interruptedSession.gameTitle || 'your last game'}.
            </div>
          </div>
          <div className="np-resume-actions">
            <button type="button" className="np-btn np-btn-primary" onClick={onResumeInterrupted}>
              Resume
            </button>
            <button type="button" className="np-btn np-btn-outline" onClick={onDiscardInterrupted}>
              Start Fresh
            </button>
          </div>
        </section>
      )}

      {/* 3 Games */}
      <section aria-label="Learning Games">
        <div className="np-games-header">
          <h2 className="np-section-title">Choose a Game</h2>
          <span className="np-games-hint">3 nursing modes</span>
        </div>

        <div className="np-games-grid-single">
          {GAMES.map((game) => {
            let metaBadge = game.duration;
            if (game.id === 'rapid_fire' && rapidFireBest !== null) {
              metaBadge = `Best: ${rapidFireBest}`;
            }

            return (
              <article key={game.id} className={`np-card np-game-card ${game.accentClass}`}>
                <div className="np-game-card-top">
                  <span className="np-game-emoji" aria-hidden="true">{game.icon}</span>
                  <span className="np-game-duration">{metaBadge}</span>
                </div>

                <h3 className="np-game-title">{game.title}</h3>
                <p className="np-game-tagline">{game.tagline}</p>

                <button
                  type="button"
                  className="np-btn np-btn-primary np-game-cta"
                  onClick={() => onSelectGame(game.id)}
                >
                  Play &rarr;
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <SevenDayBanner
        journeyDay={journeyDay}
        onSelectDay={onSelectJourneyDay}
        onLaunchRecommended={onSelectGame}
        onPreviewNotification={onPreviewNotification}
      />

      <PerformanceSnapshot
        rapidFireBest={rapidFireBest}
        activeDays={activeDays}
        recentResults={recentResults}
        completedGamesCount={completedGamesCount}
      />
    </div>
  );
}
