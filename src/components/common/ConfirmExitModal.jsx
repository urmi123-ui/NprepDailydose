import React from 'react';
import './common.css';

export function ConfirmExitModal({ open, gameName, onStay, onConfirmExit }) {
  if (!open) return null;

  return (
    <div className="np-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="exit-modal-title">
      <div className="np-modal-card">
        <h2 id="exit-modal-title" className="np-modal-title">
          Leave {gameName || 'this game'}?
        </h2>
        <p className="np-modal-body">
          Your current round progress won&apos;t be saved if you exit now.
        </p>
        <div className="np-modal-actions">
          <button type="button" className="np-btn np-btn-primary" onClick={onStay}>
            Stay in Game
          </button>
          <button type="button" className="np-btn np-btn-outline" onClick={onConfirmExit}>
            Exit to Hub
          </button>
        </div>
      </div>
    </div>
  );
}
