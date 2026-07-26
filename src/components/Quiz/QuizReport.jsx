import React from 'react';

function QuizReport({ resultData, onOpenReview, onOpenSettings, onOpenAnalytics }) {
  const {
    questions = [],
    answers = {},
    score = 0,
    total = 0,
    percentage = 0,
    timeSpentSeconds = 0,
    topicStats = {},
    weakTopics = [],
    strongTopics = [],
  } = resultData || {};

  const skippedCount = questions.filter((q) => answers[q.id] === undefined || answers[q.id] === '').length;
  const wrongCount = Math.max(0, total - score - skippedCount);
  const avgTimePerQuestion = Math.round(timeSpentSeconds / (total || 1));

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div className="quiz-report-shell animated-card">
      {/* 1. Header Banner */}
      <div className="report-header-card card">
        <div className="score-badge-circle">
          <span className="score-percentage">{percentage}%</span>
          <span className="score-subtext">Overall Score</span>
        </div>
        <div className="report-header-info">
          <h2>{percentage >= 80 ? '🎉 Exceptional Mastery!' : percentage >= 60 ? '👍 Solid Effort!' : '📚 Practice Recommended'}</h2>
          <p className="helper-text">
            You completed {total} questions in {formatTime(timeSpentSeconds)} ({avgTimePerQuestion}s avg/question).
          </p>

          <div className="report-quick-badges">
            <span className="badge">Total XP: +{30 + score * 10}</span>
            {percentage >= 90 && <span className="badge badge--success">Badge Earned: Quiz Master 🏆</span>}
          </div>
        </div>
      </div>

      {/* 2. Key Metrics Grid */}
      <div className="report-metrics-grid">
        <div className="metric-card card">
          <span className="metric-icon success">✓</span>
          <strong>{score}</strong>
          <span>Correct Answers</span>
        </div>

        <div className="metric-card card">
          <span className="metric-icon danger">✕</span>
          <strong>{wrongCount}</strong>
          <span>Wrong Answers</span>
        </div>

        <div className="metric-card card">
          <span className="metric-icon warning">⏸</span>
          <strong>{skippedCount}</strong>
          <span>Skipped Questions</span>
        </div>

        <div className="metric-card card">
          <span className="metric-icon info">⚡</span>
          <strong>{percentage}%</strong>
          <span>Accuracy Rate</span>
        </div>
      </div>

      {/* 3. Topic-Wise Performance */}
      <div className="report-section card stack">
        <h3>📌 Topic-Wise Performance</h3>
        <div className="topic-performance-list">
          {Object.keys(topicStats).length > 0 ? (
            Object.keys(topicStats).map((topic) => {
              const stat = topicStats[topic];
              const pct = Math.round((stat.correct / (stat.total || 1)) * 100);
              return (
                <div key={topic} className="topic-perf-item">
                  <div className="topic-perf-label">
                    <strong>{topic}</strong>
                    <span>
                      {stat.correct} / {stat.total} ({pct}%)
                    </span>
                  </div>
                  <div className="topic-perf-bar">
                    <div
                      className={`topic-perf-fill ${pct >= 70 ? 'high' : pct >= 50 ? 'med' : 'low'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })
          ) : (
            <p className="helper-text">No topic performance stats recorded.</p>
          )}
        </div>
      </div>

      {/* 4. Weak & Strong Areas */}
      <div className="grid-2">
        <div className="report-section card stack">
          <h3>🎯 Weak Areas to Practice</h3>
          {weakTopics.length > 0 ? (
            <ul className="icon-list icon-list--alert">
              {weakTopics.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          ) : (
            <p className="helper-text success-text">Great job! No critical weak areas detected.</p>
          )}
        </div>

        <div className="report-section card stack">
          <h3>🌟 Strong Mastered Concepts</h3>
          {strongTopics.length > 0 ? (
            <ul className="icon-list icon-list--success">
              {strongTopics.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          ) : (
            <p className="helper-text">Keep practicing to build your strong topic list!</p>
          )}
        </div>
      </div>

      {/* 5. Learning Recommendations */}
      <div className="report-section card stack">
        <h3>💡 AI Learning Recommendations</h3>
        <p className="helper-text">
          Based on your answers, focus on reviewing lecture timestamps associated with missing topics. Re-read the transcript notes and try a <strong>Weak Topic Quiz</strong>.
        </p>
      </div>

      {/* 6. Action Buttons */}
      <div className="report-actions-row">
        <button type="button" className="button-link" onClick={onOpenReview}>
          📖 Review Detailed Answers with Lecture Timestamps
        </button>
        <button type="button" className="button-link secondary" onClick={onOpenSettings}>
          🔄 Take Another Quiz
        </button>
        <button type="button" className="button-link secondary" onClick={onOpenAnalytics}>
          📊 View Analytics & History
        </button>
      </div>
    </div>
  );
}

export default QuizReport;
