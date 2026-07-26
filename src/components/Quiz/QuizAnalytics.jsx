import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../api';

function QuizAnalytics({ authEmail, onBackToSettings }) {
  const [attempts, setAttempts] = useState([]);
  const [stats, setStats] = useState({
    highest_score: 0,
    avg_score: 0,
    total_quizzes: 0,
    weak_topics: [],
    strong_topics: [],
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadAnalytics = async () => {
      setIsLoading(true);
      try {
        const data = await apiRequest(`/api/quiz/analytics?email=${encodeURIComponent(authEmail || '')}`);
        if (data) {
          setAttempts(data.attempts || []);
          setStats(data.stats || {});
        }
      } catch (err) {
        console.error('Failed to load quiz analytics', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadAnalytics();
  }, [authEmail]);

  return (
    <div className="quiz-analytics-shell animated-card">
      <div className="analytics-header-card card">
        <div>
          <h2>📊 Quiz Performance Analytics & History</h2>
          <p className="helper-text">Track your score evolution, accuracy trends, and topic mastery over time.</p>
        </div>
        <button type="button" className="button-link secondary sm-btn" onClick={onBackToSettings}>
          ← Back to Quiz Config
        </button>
      </div>

      {/* Stats Summary */}
      <div className="analytics-stats-grid">
        <div className="stat-card card">
          <span className="stat-icon">🏆</span>
          <strong>{stats.highest_score || 0}%</strong>
          <span>Highest Score</span>
        </div>

        <div className="stat-card card">
          <span className="stat-icon">📈</span>
          <strong>{stats.avg_score || 0}%</strong>
          <span>Average Score</span>
        </div>

        <div className="stat-card card">
          <span className="stat-icon">📝</span>
          <strong>{stats.total_quizzes || 0}</strong>
          <span>Total Quizzes Completed</span>
        </div>
      </div>

      {/* History Table */}
      <div className="analytics-history-card card stack">
        <h3>📜 Recent Quiz Attempts</h3>
        {isLoading ? (
          <p className="helper-text">Loading quiz attempt history...</p>
        ) : attempts.length > 0 ? (
          <div className="table-responsive">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Mode</th>
                  <th>Score</th>
                  <th>Percentage</th>
                  <th>Time Taken</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((att) => (
                  <tr key={att.id}>
                    <td>{att.created_at || 'Recent'}</td>
                    <td>
                      <span className="mode-pill">{att.mode || 'Mixed'}</span>
                    </td>
                    <td>
                      <strong>
                        {att.score} / {att.total}
                      </strong>
                    </td>
                    <td>
                      <span className={`score-badge ${att.percentage >= 70 ? 'high' : 'low'}`}>
                        {att.percentage}%
                      </span>
                    </td>
                    <td>{att.time_taken ? `${Math.floor(att.time_taken / 60)}m ${att.time_taken % 60}s` : 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="helper-text">No quiz attempts recorded yet. Complete your first quiz to generate analytics!</p>
        )}
      </div>

      <div className="analytics-actions">
        <button type="button" className="button-link" onClick={onBackToSettings}>
          🚀 Start a New Quiz
        </button>
      </div>
    </div>
  );
}

export default QuizAnalytics;
