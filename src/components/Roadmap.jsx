import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api';

function Roadmap({ missingTopics = [], email = '' }) {
  const [phases, setPhases] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (missingTopics.length > 0 && email) {
      setLoading(true);
      const formData = new FormData();
      missingTopics.forEach(t => formData.append('missing_topics', t));
      formData.append('email', email);

      apiRequest('/api/generate_roadmap', {
        method: 'POST',
        body: formData,
      })
        .then((data) => {
          if (data?.roadmap) {
            setPhases(data.roadmap);
          }
        })
        .catch(() => {
          // Fallback static roadmap
          const fallback = missingTopics.slice(0, 5).map((t, idx) => ({
            phase: `Phase ${idx + 1}`,
            title: `Learn ${t}`,
            duration: '3 days',
            steps: [
              `Review textbook details and online documentations for ${t}.`,
              `Practice writing lightweight exercises using ${t} structures.`,
              `Complete custom feedback quizzes to test concept coverage.`
            ]
          }));
          setPhases(fallback);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setPhases([]);
    }
  }, [missingTopics, email]);

  if (!missingTopics || missingTopics.length === 0) {
    return (
      <div className="roadmap-empty card">
        <h4>🎉 All Concepts Covered!</h4>
        <p>Your learning tracker analysis shows no missing concepts. Great job keeping your syllabus fully matched!</p>
      </div>
    );
  }

  return (
    <div className="roadmap-container stack">
      <div className="panel-header-row">
        <h3>🛣️ Personalized Skill Gap Roadmap</h3>
        <p className="helper-text">Step-by-step custom guide to bridge missing learning concepts</p>
      </div>

      {loading ? (
        <div className="roadmap-loader">
          <span className="spinner">⌛</span> Generating your customized roadmap...
        </div>
      ) : (
        <div className="roadmap-phases">
          {phases.map((p, idx) => (
            <div key={idx} className="roadmap-phase-card card animated-card" style={{ animationDelay: `${idx * 0.1}s` }}>
              <div className="roadmap-phase-header">
                <span className="phase-badge">{p.phase}</span>
                <span className="phase-duration">⏱️ {p.duration}</span>
              </div>
              <h4 className="phase-title">{p.title}</h4>
              <ul className="phase-steps">
                {p.steps.map((step, sIdx) => (
                  <li key={sIdx} className="phase-step-item">
                    <span className="step-bullet">•</span>
                    <span className="step-text">{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Roadmap;
