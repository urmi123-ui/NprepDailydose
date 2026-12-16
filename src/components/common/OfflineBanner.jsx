import React from 'react';
import './common.css';

export function OfflineBanner({ isOffline, onRestore }) {
  if (!isOffline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        padding: '8px 14px',
        backgroundColor: 'var(--np-warning-bg)',
        color: '#78350f',
        borderBottom: '1px solid rgba(217, 119, 6, 0.25)',
        fontSize: '12px',
        fontWeight: 600,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
      }}
    >
      <span>Connection lost. Your progress is saved.</span>
      {onRestore && (
        <button
          type="button"
          onClick={onRestore}
          style={{
            border: '1px solid rgba(120, 53, 15, 0.3)',
            background: '#ffffff',
            color: '#78350f',
            borderRadius: '999px',
            padding: '4px 10px',
            fontSize: '11px',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          Reconnect
        </button>
      )}
    </div>
  );
}
