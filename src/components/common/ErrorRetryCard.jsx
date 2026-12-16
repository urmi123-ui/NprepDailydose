import React from 'react';
import './common.css';

export function ErrorRetryCard({
  title = "Couldn't load this question",
  message = "Your progress is safe. Let's try loading it again.",
  onRetry,
  onBackToHub,
}) {
  return (
    <div className="np-card np-error-card" role="alert">
      <div className="np-error-icon" aria-hidden="true">!</div>
      <h3 className="np-error-title">{title}</h3>
      <p className="np-error-message">{message}</p>
      <div className="np-error-actions">
        {onRetry && (
          <button type="button" className="np-btn np-btn-primary" onClick={onRetry}>
            Tap to Reload
          </button>
        )}
        {onBackToHub && (
          <button type="button" className="np-btn np-btn-outline" onClick={onBackToHub}>
            Back to Play &amp; Learn
          </button>
        )}
      </div>
    </div>
  );
}
