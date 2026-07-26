import React, { useState } from 'react';
import MiniTrendChart from './MiniTrendChart';

function ExpandableList({ title, items, listClass, icon = '•' }) {
  const [isOpen, setIsOpen] = useState(false);
  const showReadMore = items.length > 2;
  const visibleItems = showReadMore ? items.slice(0, 2) : items;

  return (
    <>
      <ul className={`icon-list ${listClass}`}>
        {visibleItems.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      {showReadMore && (
        <button
          type="button"
          className="list-read-more-link"
          onClick={() => setIsOpen(true)}
        >
          ... Read more
        </button>
      )}

      {isOpen && (
        <div className="instagram-modal-overlay" onClick={() => setIsOpen(false)}>
          <div className="instagram-modal-container" onClick={(e) => e.stopPropagation()}>
            <div className="instagram-modal-header">
              <h3>{title}</h3>
            </div>
            <div className="instagram-modal-body">
              {items.map((item, idx) => (
                <div key={`${item}-${idx}`} className="instagram-modal-item">
                  <span style={{ fontSize: '1.1rem' }}>{icon}</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
            <div className="instagram-modal-footer">
              <button
                type="button"
                className="instagram-modal-close-btn"
                onClick={() => setIsOpen(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Results({ coverage, matched, missing, recommendations, progress }) {
  const progressValues = progress || [];
  const startingPoint = progressValues[0] ?? 0;
  const latestPoint = progressValues[progressValues.length - 1] ?? 0;

  return (
    <div className="card dashboard-card">
      <div className="card-heading">
        <span className="section-icon section-icon--blue">↗</span>
        <div>
          <p className="eyebrow">Dashboard insight</p>
          <h3>Learning results</h3>
        </div>
      </div>
      <div className="progress-bar" aria-label="coverage">
        <div style={{ width: `${coverage}%` }} />
      </div>
      <div className="result-score-row">
        <strong>{coverage}%</strong>
        <span>syllabus coverage</span>
      </div>

      <div className="results-layout">
        <MiniTrendChart
          title="Progress over time"
          subtitle="Coverage trend"
          values={progressValues}
          color="blue"
          metrics={[
            { label: 'Start', value: `${startingPoint}%` },
            { label: 'Latest', value: `${latestPoint}%` },
            { label: 'Gain', value: `${Math.max(latestPoint - startingPoint, 0)}%` },
          ]}
        />

        <div className="result-panels">
          <div className="result-panel">
            <h4>Covered topics</h4>
            <ExpandableList title="Covered topics" items={matched} listClass="icon-list--success" icon="✓" />
          </div>
          <div className="result-panel">
            <h4>Missing topics</h4>
            <ExpandableList title="Missing topics" items={missing} listClass="icon-list--alert" icon="!" />
          </div>
          <div className="result-panel result-panel--wide">
            <h4>Recommendations</h4>
            <ExpandableList title="Recommendations" items={recommendations} listClass="icon-list--spark" icon="✦" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Results;
