import React from 'react';
import '../common/common.css';

export function NotificationPreview({ open, journeyItem, onClose, onOpenGame }) {
  if (!open || !journeyItem) return null;

  return (
    <div className="np-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="notif-preview-title">
      <div className="np-modal-card">
        <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--np-primary)', marginBottom: '8px' }}>
          CONTEXTUAL PUSH PREVIEW &bull; DAY {journeyItem.day}
        </div>
        <div
          style={{
            padding: '12px',
            borderRadius: '12px',
            backgroundColor: 'var(--np-surface-muted)',
            border: '1px solid var(--np-border)',
            marginBottom: '12px',
          }}
        >
          <div id="notif-preview-title" style={{ fontSize: '14px', fontWeight: 700, marginBottom: '4px' }}>
            {journeyItem.notifTitle}
          </div>
          <div style={{ fontSize: '13px', color: 'var(--np-text-secondary)', lineHeight: 1.4 }}>
            {journeyItem.notifBody}
          </div>
        </div>
        <p style={{ margin: '0 0 14px', fontSize: '12px', color: 'var(--np-text-muted)', lineHeight: 1.4 }}>
          Push notifications are the primary re-engagement channel; WhatsApp/Telegram are only used where consent and channel availability permit.
        </p>
        <div className="np-modal-actions">
          <button
            type="button"
            className="np-btn np-btn-primary"
            onClick={() => {
              onClose();
              onOpenGame(journeyItem.recommendedGame);
            }}
          >
            {journeyItem.recommendedLabel}
          </button>
          <button type="button" className="np-btn np-btn-outline" onClick={onClose}>
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
}
