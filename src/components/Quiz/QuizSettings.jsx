import React, { useState } from 'react';

function QuizSettings({ analysisData, weakTopicsList = [], onStartQuiz, onOpenAnalytics }) {
  const { topics = [], matched = [], missing = [] } = analysisData || {};
  const availableTopics = topics.length > 0 ? topics : Array.from(new Set([...matched, ...missing]));

  const [mode, setMode] = useState('mixed'); // practice, timed, exam, rapid_fire, topic_wise, weak_topic, mixed
  const [count, setCount] = useState('10');
  const [difficulty, setDifficulty] = useState('mixed');
  const [timerMinutes, setTimerMinutes] = useState('10');
  const [customTimer, setCustomTimer] = useState('');
  const [questionTypes, setQuestionTypes] = useState('mixed');
  const [selectedTopic, setSelectedTopic] = useState(availableTopics[0] || 'all');

  const handleStart = (e) => {
    e.preventDefault();
    let finalTimer = 0;
    if (mode === 'rapid_fire') {
      finalTimer = 10; // 10s per question
    } else if (mode === 'practice') {
      finalTimer = 0; // Off
    } else if (timerMinutes === 'custom') {
      finalTimer = (parseInt(customTimer, 10) || 5) * 60;
    } else if (timerMinutes !== 'off') {
      finalTimer = (parseInt(timerMinutes, 10) || 10) * 60;
    }

    onStartQuiz({
      mode,
      count,
      selectedDifficulty: difficulty,
      timerSeconds: finalTimer,
      questionTypeFilter: questionTypes,
      selectedTopic,
      weakTopicsList,
    });
  };

  return (
    <div className="quiz-settings-shell animated-card">
      <div className="settings-header-banner card">
        <div className="banner-title-group">
          <span className="section-icon section-icon--violet">⚡</span>
          <div>
            <p className="eyebrow">AI Quiz Generator</p>
            <h2>Configure Your Lecture Quiz</h2>
          </div>
        </div>
        <p className="helper-text">
          Questions are dynamically derived from your analyzed lecture syllabus, transcript, and key concepts.
        </p>
        <button type="button" className="button-link secondary sm-btn analytics-top-btn" onClick={onOpenAnalytics}>
          📊 Quiz Analytics & History
        </button>
      </div>

      <form onSubmit={handleStart} className="settings-grid-layout">
        {/* 1. Quiz Mode Selection */}
        <section className="settings-card card stack">
          <h3>🎯 1. Select Quiz Mode</h3>
          <div className="mode-options-grid">
            {[
              { id: 'practice', title: 'Practice Mode', desc: 'Unlimited time, instant answers & explanations', icon: '💡' },
              { id: 'timed', title: 'Timed Test', desc: 'Custom countdown timer, auto-submit, no hints', icon: '⏱️' },
              { id: 'exam', title: 'Exam Mode', desc: 'Full-screen strict test, no reveals until final score', icon: '🎓' },
              { id: 'rapid_fire', title: 'Rapid Fire', desc: '10 seconds per question auto-advance', icon: '⚡' },
              { id: 'topic_wise', title: 'Topic-Wise Quiz', desc: 'Target a specific extracted syllabus topic', icon: '📌' },
              { id: 'mixed', title: 'Mixed Quiz', desc: 'Balanced random mix of all topics & question types', icon: '🔀' },
              { id: 'weak_topic', title: 'Weak Topic Focus', desc: 'Focus on concepts where previous accuracy was low', icon: '🎯' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                className={`mode-selector-btn ${mode === m.id ? 'active' : ''}`}
                onClick={() => setMode(m.id)}
              >
                <span className="mode-icon">{m.icon}</span>
                <div className="mode-info">
                  <strong>{m.title}</strong>
                  <small>{m.desc}</small>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 2. Topic Picker (if Topic-wise selected) */}
        {mode === 'topic_wise' && (
          <section className="settings-card card stack animated-card">
            <h3>📌 Select Target Topic</h3>
            <div className="form-group">
              <select value={selectedTopic} onChange={(e) => setSelectedTopic(e.target.value)}>
                {availableTopics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </section>
        )}

        {/* 3. Question Count & Difficulty */}
        <section className="settings-card card stack">
          <h3>⚙️ 2. Question Quantity & Difficulty</h3>
          <div className="grid-2">
            <div className="form-group">
              <label>Number of Questions</label>
              <div className="segmented-control">
                {['10', '20', '30', '50', 'all'].map((num) => (
                  <button
                    key={num}
                    type="button"
                    className={`segment-btn ${count === num ? 'active' : ''}`}
                    onClick={() => setCount(num)}
                  >
                    {num === 'all' ? 'All' : num}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Difficulty Level</label>
              <div className="segmented-control">
                {['mixed', 'easy', 'medium', 'hard'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={`segment-btn ${difficulty === d ? 'active' : ''}`}
                    onClick={() => setDifficulty(d)}
                  >
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Timer & Question Format */}
        <section className="settings-card card stack">
          <h3>⏳ 3. Timer & Question Format</h3>
          <div className="grid-2">
            <div className="form-group">
              <label>Countdown Timer</label>
              {mode === 'rapid_fire' ? (
                <p className="helper-text">Rapid Fire enforces 10s per question.</p>
              ) : mode === 'practice' ? (
                <p className="helper-text">Practice Mode disables the timer.</p>
              ) : (
                <div className="segmented-control">
                  {['off', '5', '10', '20', '30', 'custom'].map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`segment-btn ${timerMinutes === t ? 'active' : ''}`}
                      onClick={() => setTimerMinutes(t)}
                    >
                      {t === 'off' ? 'Off' : t === 'custom' ? 'Custom' : `${t}m`}
                    </button>
                  ))}
                </div>
              )}
              {timerMinutes === 'custom' && mode !== 'rapid_fire' && mode !== 'practice' && (
                <input
                  type="number"
                  placeholder="Minutes (e.g., 15)"
                  value={customTimer}
                  onChange={(e) => setCustomTimer(e.target.value)}
                  style={{ marginTop: '8px' }}
                />
              )}
            </div>

            <div className="form-group">
              <label>Question Format Filter</label>
              <div className="segmented-control">
                {[
                  { id: 'mixed', label: 'Mixed' },
                  { id: 'mcq_only', label: 'MCQ Only' },
                  { id: 'theory', label: 'Conceptual / Multi' },
                ].map((tf) => (
                  <button
                    key={tf.id}
                    type="button"
                    className={`segment-btn ${questionTypes === tf.id ? 'active' : ''}`}
                    onClick={() => setQuestionTypes(tf.id)}
                  >
                    {tf.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="start-actions-row">
          <button type="submit" className="button-link start-quiz-big-btn">
            🚀 Launch Full-Screen Quiz ({count === 'all' ? 'All' : count} Questions)
          </button>
        </div>
      </form>
    </div>
  );
}

export default QuizSettings;
