import React from 'react';
import './hub.css';

const GAME_NAMES = {
  fastest_finger_first: 'Fastest Finger First',
  rapid_fire: 'Rapid Fire',
  head_to_head: 'Head-to-Head Showdown',
};

export function PerformanceSnapshot({
  rapidFireBest,
  activeDays,
  recentResults,
  completedGamesCount,
}) {
  const latest = recentResults[0] || null;

  return (
    <section className="np-card np-snapshot-card" aria-label="Personal Performance">
      <div className="np-snapshot-header">
        <h3 className="np-section-title">Your Progress</h3>
        <span className="np-snapshot-days">
          {activeDays} active {activeDays === 1 ? 'day' : 'days'}
        </span>
      </div>

      <div className="np-snapshot-grid">
        <div className="np-stat-box">
          <span className="np-stat-label">Rapid Fire Best</span>
          <strong className="np-stat-value">
            {rapidFireBest !== null ? `${rapidFireBest} pts` : 'Not set yet'}
          </strong>
        </div>

        <div className="np-stat-box">
          <span className="np-stat-label">Games Completed</span>
          <strong className="np-stat-value">{completedGamesCount}</strong>
        </div>
      </div>

      {latest && (
        <div className="np-recent-row">
          <span>
            Last played: <strong>{GAME_NAMES[latest.game] || latest.game}</strong>
          </span>
          <span className="np-recent-score">{latest.score} pts</span>
        </div>
      )}
    </section>
  );
}
