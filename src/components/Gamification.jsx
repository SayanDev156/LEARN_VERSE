import React, { useState } from 'react';

const defaultLeaderboard = [
  { name: 'Maya', score: 96 },
  { name: 'Ava', score: 91 },
  { name: 'Abhay', score: 88 },
  { name: 'Liam', score: 85 },
  { name: 'Sophia', score: 82 },
  { name: 'Jackson', score: 79 },
  { name: 'Olivia', score: 75 },
  { name: 'Lucas', score: 71 },
];

function Gamification({ gamification }) {
  const [showAll, setShowAll] = useState(false);

  const streak = gamification?.streak ?? 6;
  const medals = gamification?.medals ?? 12;
  
  const rawLeaderboard = gamification?.leaderboard || [];
  // Merge rawLeaderboard with defaultLeaderboard to ensure we have > 5 items
  const mergedLeaderboard = rawLeaderboard.length > 0 
    ? [...rawLeaderboard, ...defaultLeaderboard.filter(d => !rawLeaderboard.some(r => r.name.toLowerCase() === d.name.toLowerCase()))]
    : defaultLeaderboard;

  // Sort by score descending
  const sortedLeaderboard = [...mergedLeaderboard].sort((a, b) => b.score - a.score);
  const visibleLeaderboard = showAll ? sortedLeaderboard : sortedLeaderboard.slice(0, 5);

  return (
    <div className="card dashboard-card dashboard-card--accent">
      <div className="card-heading">
        <span className="section-icon section-icon--violet">★</span>
        <div>
          <p className="eyebrow">Motivation</p>
          <h3>Your Progress</h3>
        </div>
      </div>

      {/* Streaks & Medals Credit Points Widgets */}
      <div className="credit-points-row">
        <div className="credit-card credit-card--streak">
          <span className="credit-card__icon">🔥</span>
          <strong className="credit-card__value">{streak} Days</strong>
          <span className="credit-card__label">Daily Streak</span>
        </div>
        <div className="credit-card credit-card--medals">
          <span className="credit-card__icon">🥉</span>
          <strong className="credit-card__value">{medals} Medals</strong>
          <span className="credit-card__label">Daily Study</span>
        </div>
      </div>

      <div className="result-panel result-panel--soft">
        <h4>Leaderboard</h4>
        <ul className="icon-list icon-list--trophy">
          {visibleLeaderboard.map((item, index) => (
            <li key={`${item.name}-${index}`}>
              {index + 1}. {item.name}: {item.score}%
            </li>
          ))}
        </ul>
        {sortedLeaderboard.length > 5 && (
          <button
            type="button"
            className="list-read-more-link"
            onClick={() => setShowAll(!showAll)}
            style={{ marginTop: '8px' }}
          >
            {showAll ? 'Show less' : 'Read more'}
          </button>
        )}
      </div>
    </div>
  );
}

export default Gamification;
