import React from 'react';
import MiniTrendChart from './MiniTrendChart';

function TeacherDashboard({ teacherStats }) {
  const completion = teacherStats?.class_completion_rate ?? 84;
  const topic = teacherStats?.most_improved_topic ?? 'API integration';
  const engagement = teacherStats?.average_engagement ?? 91;
  return (
    <div className="card dashboard-card">
      <div className="card-heading">
        <span className="section-icon section-icon--teal">◐</span>
        <div>
          <p className="eyebrow">Class view</p>
          <h3>Teacher dashboard</h3>
        </div>
      </div>

      <div className="result-grid result-grid--compact">
        <div className="result-metric">
          <span>Completion</span>
          <strong>{completion}%</strong>
        </div>
        <div className="result-metric">
          <span>Engagement</span>
          <strong>{engagement}%</strong>
        </div>
        <div className="result-metric">
          <span>Top topic</span>
          <strong>{topic}</strong>
        </div>
      </div>

      <MiniTrendChart
        title="Class performance"
        subtitle="Participation trend"
        values={[72, 76, completion, engagement]}
        color="teal"
        metrics={[
          { label: 'Active', value: `${engagement}%` },
          { label: 'Coverage', value: `${completion}%` },
          { label: 'Trend', value: 'Up' },
        ]}
      />
    </div>
  );
}

export default TeacherDashboard;
