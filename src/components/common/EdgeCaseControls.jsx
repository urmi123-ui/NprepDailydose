import React, { useState } from 'react';

export function EdgeCaseControls({ simFlags, onToggleFlag }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="np-card" style={{ padding: '12px 14px', marginTop: '4px' }}>
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'transparent',
          border: 'none',
          padding: 0,
          fontSize: '12px',
          fontWeight: 700,
          color: 'var(--np-text-secondary)',
          cursor: 'pointer',
        }}
      >
        <span>Demo Edge-Case Simulator</span>
        <span>{expanded ? 'Hide' : 'Show'}</span>
      </button>

      {expanded && (
        <div style={{ display: 'grid', gap: '8px', marginTop: '10px', fontSize: '12px', color: 'var(--np-text-secondary)' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              checked={simFlags.offline}
              onChange={() => onToggleFlag('offline')}
            />
            Simulate Network Drop (Offline)
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              checked={simFlags.loadError}
              onChange={() => onToggleFlag('loadError')}
            />
            Simulate Question Load Failure
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              checked={simFlags.disconnect}
              onChange={() => onToggleFlag('disconnect')}
            />
            Simulate Opponent Disconnect
          </label>
        </div>
      )}
    </section>
  );
}
