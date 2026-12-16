import React from 'react';
import './hub.css';

const JOURNEY_DAYS = [
  {
    day: 1,
    title: 'Welcome back to NPrep',
    nudge: 'Start with a quick 2-minute round—no long study block needed.',
    recommendedGame: 'fastest_finger_first',
    recommendedLabel: 'Try Fastest Finger First',
    notifTitle: '2 mins free before your next shift?',
    notifBody: 'Play 1 quick nursing duel on Play & Learn and test your speed.',
  },
  {
    day: 2,
    title: 'Try a fresh mechanic today',
    nudge: 'Switch pace with a 1-minute Rapid Fire sprint (20 questions).',
    recommendedGame: 'rapid_fire',
    recommendedLabel: 'Start Rapid Fire',
    notifTitle: 'Ready for a 1-min Rapid Fire?',
    notifBody: 'See how many of the 20 NORCET/RRB questions you can crack in 60 seconds.',
  },
  {
    day: 3,
    title: 'Build on your progress',
    nudge: 'Check your personal best and see if you can beat your earlier score.',
    recommendedGame: 'rapid_fire',
    recommendedLabel: 'Beat Your Best',
    notifTitle: 'You set a baseline on NPrep!',
    notifBody: 'Can you beat your previous Rapid Fire score today?',
  },
  {
    day: 4,
    title: 'Sharpen your speed & accuracy',
    nudge: 'Jump into a quick 10-question Fastest Finger First duel.',
    recommendedGame: 'fastest_finger_first',
    recommendedLabel: 'Play Fastest Finger First',
    notifTitle: 'Ready for a quick nursing duel?',
    notifBody: 'Test your speed and accuracy across 10 nursing questions.',
  },
  {
    day: 5,
    title: 'Challenge an opponent',
    nudge: 'Use your Double Points strategy wisely in Head-to-Head Showdown.',
    recommendedGame: 'head_to_head',
    recommendedLabel: 'Play Showdown',
    notifTitle: '10 questions. 1 Double Points boost.',
    notifBody: 'Test your strategy in Head-to-Head Showdown today.',
  },
  {
    day: 6,
    title: 'Keep the momentum going',
    nudge: 'Pick any mode that fits your break—even 1 minute counts.',
    recommendedGame: 'rapid_fire',
    recommendedLabel: 'Open Rapid Fire',
    notifTitle: '1-minute nursing sprint waiting',
    notifBody: 'Take a 1-minute break with Rapid Fire on NPrep.',
  },
  {
    day: 7,
    title: 'Weekly recap & next challenge',
    nudge: 'Review your active days this week and keep your study routine going.',
    recommendedGame: 'head_to_head',
    recommendedLabel: 'Play Weekly Match',
    notifTitle: 'Your 7-day NPrep recap is ready',
    notifBody: 'See your progress and play one quick round today.',
  },
];

export function getJourneyConfig(day) {
  return JOURNEY_DAYS.find((item) => item.day === day) || JOURNEY_DAYS[0];
}

export function SevenDayBanner({
  journeyDay,
  onSelectDay,
  onLaunchRecommended,
  onPreviewNotification,
}) {
  const current = getJourneyConfig(journeyDay);

  return (
    <section className="np-card np-journey-card" aria-label="Seven-Day Engagement Journey">
      <div className="np-journey-top">
        <span className="np-journey-badge">Day {current.day} of 7</span>
        <button
          type="button"
          className="np-journey-notif-btn"
          onClick={() => onPreviewNotification(current)}
        >
          Push Preview
        </button>
      </div>

      <h2 className="np-journey-title">{current.title}</h2>
      <p className="np-journey-nudge">{current.nudge}</p>

      <div className="np-journey-actions">
        <button
          type="button"
          className="np-btn np-btn-primary np-journey-cta"
          onClick={() => onLaunchRecommended(current.recommendedGame)}
        >
          {current.recommendedLabel}
        </button>
      </div>

      <div className="np-journey-days" role="group" aria-label="Preview 7-day journey">
        {JOURNEY_DAYS.map((item) => (
          <button
            key={item.day}
            type="button"
            className={`np-day-pill ${item.day === journeyDay ? 'is-active' : ''}`}
            onClick={() => onSelectDay(item.day)}
            aria-pressed={item.day === journeyDay}
          >
            D{item.day}
          </button>
        ))}
      </div>
    </section>
  );
}
