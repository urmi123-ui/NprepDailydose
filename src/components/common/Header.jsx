import React from 'react';
import './common.css';

export function Header({ playerId, title, showBack, onBack, onOpenDailyDose }) {
  return (
    <header className="np-header">
      <div className="np-header-left">
        {showBack ? (
          <button
            type="button"
            className="np-icon-btn"
            onClick={onBack}
            aria-label="Go back"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        ) : (
          <span className="np-pass-badge" aria-label="NPrep">
            <span style={{ fontSize: '16px', marginRight: '2px' }}>☰</span>
            <span className="np-pass-pill">PASS</span>
          </span>
        )}
      </div>

      <div className="np-header-center">
        {showBack ? (
          <span className="np-header-title-text">{title || 'NPrep Daily Dose'}</span>
        ) : (
          <button
            type="button"
            className="np-header-pill"
            onClick={onOpenDailyDose}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
            Daily Dose
          </button>
        )}
      </div>

      <div className="np-header-right">
        <span className="np-player-id-chip" title="Anonymous Player ID">
          ID: {playerId}
        </span>
      </div>
    </header>
  );
}
