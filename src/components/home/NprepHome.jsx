import React from 'react';
import './home.css';

export function NprepHome({ onOpenDailyDose, streakDays }) {
  return (
    <div className="np-home-stack">
      {/* Compact NPrep Daily Dose Entry Card / Icon (User Request) */}
      <button
        type="button"
        className="np-card np-daily-dose-entry"
        onClick={onOpenDailyDose}
      >
        <div className="np-daily-dose-icon" aria-hidden="true">
          ⚡
        </div>
        <div className="np-daily-dose-copy">
          <div className="np-daily-dose-top">
            <span className="np-daily-dose-title">NPrep Daily Dose</span>
            <span className="np-daily-dose-badge">3 Games</span>
          </div>
          <span className="np-daily-dose-sub">
            Quick nursing challenges &bull; {streakDays > 0 ? `${streakDays}d active` : 'Play now'}
          </span>
        </div>
        <span className="np-chevron" aria-hidden="true">&rsaquo;</span>
      </button>

      {/* Recent Lesson Row (from Screenshot 204918.png) */}
      <div className="np-card np-home-row-card">
        <div className="np-home-row-icon is-lavender" aria-hidden="true">📄</div>
        <div className="np-home-row-title">Health care Associated Infections</div>
        <span className="np-chevron" aria-hidden="true">&rsaquo;</span>
      </div>

      {/* Latest Nursing Job Alerts Banner (from Screenshot 204918.png) */}
      <div className="np-job-banner">
        <div className="np-job-banner-copy">
          <h3>Latest Nursing Job Alerts!</h3>
          <p>Don&apos;t miss government and private jobs updates</p>
          <span className="np-job-cta-pill">Check Openings</span>
        </div>
        <div className="np-job-banner-art" aria-hidden="true">🩺</div>
      </div>

      {/* FREE Talk to Counsellors (from Screenshot 204918.png) */}
      <div className="np-counsellor-wrap">
        <span className="np-free-tag">FREE</span>
        <div className="np-card np-home-row-card">
          <div className="np-home-row-icon is-blue" aria-hidden="true">📞</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '11px', color: 'var(--np-text-muted)' }}>
              Need guidance on your preparation?
            </div>
            <div className="np-home-row-title">Talk to our Counsellors</div>
          </div>
          <span className="np-chevron" aria-hidden="true">&rsaquo;</span>
        </div>
      </div>

      {/* Lectures / QBank / Tests Horizontal Cards (from Screenshot 204918.png) */}
      <div className="np-feature-scroll">
        <div className="np-card np-feature-card">
          <h4>Lectures</h4>
          <p>Learn every concept with complete clarity</p>
          <div className="np-feature-footer">
            <span className="np-circle-arrow">&rarr;</span>
            <span className="np-feature-emoji" aria-hidden="true">▶️</span>
          </div>
        </div>

        <div className="np-card np-feature-card">
          <h4>QBank</h4>
          <p>Practice until every concept feels easy</p>
          <div className="np-feature-footer">
            <span className="np-circle-arrow">&rarr;</span>
            <span className="np-feature-emoji" aria-hidden="true">❓</span>
          </div>
        </div>

        <div className="np-card np-feature-card">
          <h4>Tests</h4>
          <p>Practice exam-ready mocks</p>
          <div className="np-feature-footer">
            <span className="np-circle-arrow">&rarr;</span>
            <span className="np-feature-emoji" aria-hidden="true">📝</span>
          </div>
        </div>
      </div>
    </div>
  );
}
