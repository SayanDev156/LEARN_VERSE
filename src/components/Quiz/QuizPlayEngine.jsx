import React, { useEffect, useState, useRef } from 'react';

function triggerConfettiEffect() {
  const container = document.createElement('div');
  container.className = 'confetti-container-overlay';
  document.body.appendChild(container);

  for (let i = 0; i < 45; i++) {
    const p = document.createElement('span');
    p.className = 'confetti-particle';
    p.style.left = `${Math.random() * 100}%`;
    p.style.backgroundColor = ['#2563eb', '#7c3aed', '#f97316', '#10b981', '#ec4899'][i % 5];
    p.style.animationDelay = `${Math.random() * 0.6}s`;
    container.appendChild(p);
  }

  setTimeout(() => {
    container.remove();
  }, 3500);
}

function QuizPlayEngine({ questions, settings, onFinishQuiz, onExitQuiz }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { [qId]: answerValue }
  const [flagged, setFlagged] = useState({}); // { [qId]: boolean }
  const [revealedExplanations, setRevealedExplanations] = useState({}); // Practice mode
  const [showPalette, setShowPalette] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const initialTimer = settings.timerSeconds || 0;
  const [timeLeft, setTimeLeft] = useState(initialTimer);
  const startTimeRef = useRef(Date.now());

  const currentQuestion = questions[currentIndex] || {};
  const isLastQuestion = currentIndex === questions.length - 1;
  const isPracticeMode = settings.mode === 'practice';
  const isRapidFire = settings.mode === 'rapid_fire';

  // 1. Timer Logic
  useEffect(() => {
    if (initialTimer <= 0 || isPaused) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          handleFinalSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [initialTimer, isPaused]);

  // Rapid Fire 10s Timer Reset per question
  useEffect(() => {
    if (isRapidFire) {
      setTimeLeft(10);
    }
  }, [currentIndex, isRapidFire]);

  // 2. Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;

      if (e.key >= '1' && e.key <= '4') {
        const optionIndex = parseInt(e.key, 10) - 1;
        if (currentQuestion.options && currentQuestion.options[optionIndex]) {
          handleSelectAnswer(currentQuestion.options[optionIndex]);
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (isLastQuestion) {
          handleFinalSubmit();
        } else {
          handleNext();
        }
      } else if (e.key === 'p' || e.key === 'P') {
        if (initialTimer > 0) setIsPaused((prev) => !prev);
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, currentQuestion, isLastQuestion, initialTimer]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const handleSelectAnswer = (value) => {
    const qId = currentQuestion.id;
    if (currentQuestion.type === 'multi_correct') {
      const existing = answers[qId] || [];
      const updated = existing.includes(value)
        ? existing.filter((v) => v !== value)
        : [...existing, value];
      setAnswers((prev) => ({ ...prev, [qId]: updated }));
    } else {
      setAnswers((prev) => ({ ...prev, [qId]: value }));
    }

    if (isPracticeMode) {
      setRevealedExplanations((prev) => ({ ...prev, [qId]: true }));
    }
  };

  const toggleFlagQuestion = () => {
    const qId = currentQuestion.id;
    setFlagged((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleSkip = () => {
    handleNext();
  };

  const handleFinalSubmit = () => {
    triggerConfettiEffect();
    const timeSpent = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));

    // Calculate score
    let score = 0;
    const topicStats = {};

    questions.forEach((q) => {
      const userAns = answers[q.id];
      let isCorrect = false;

      if (q.type === 'multi_correct') {
        const correctSet = new Set(q.correctAnswer.map((idx) => q.options[idx]));
        const userSet = new Set(userAns || []);
        isCorrect = correctSet.size === userSet.size && [...correctSet].every((val) => userSet.has(val));
      } else if (q.type === 'fill_blank') {
        isCorrect = (userAns || '').toString().trim().toLowerCase() === q.correctAnswer.toString().trim().toLowerCase();
      } else if (q.type === 'mcq' || q.type === 'true_false') {
        const expectedText = typeof q.correctAnswer === 'number' ? q.options[q.correctAnswer] : q.correctAnswer;
        isCorrect = userAns === expectedText;
      } else {
        isCorrect = !!userAns;
      }

      if (isCorrect) score += 1;

      // Track topic stats
      if (!topicStats[q.topic]) {
        topicStats[q.topic] = { total: 0, correct: 0 };
      }
      topicStats[q.topic].total += 1;
      if (isCorrect) topicStats[q.topic].correct += 1;
    });

    const percentage = Math.round((score / (questions.length || 1)) * 100);
    const weakTopics = Object.keys(topicStats).filter((t) => topicStats[t].correct / topicStats[t].total < 0.6);
    const strongTopics = Object.keys(topicStats).filter((t) => topicStats[t].correct / topicStats[t].total >= 0.6);

    onFinishQuiz({
      questions,
      answers,
      flagged,
      score,
      total: questions.length,
      percentage,
      timeSpentSeconds: timeSpent,
      topicStats,
      weakTopics,
      strongTopics,
    });
  };

  // Timer formatting
  const formatTimer = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const timerPercentage = initialTimer > 0 ? (timeLeft / initialTimer) * 100 : 100;
  const strokeDashoffset = 126 - (126 * timerPercentage) / 100;

  return (
    <div className={`quiz-fullscreen-shell ${isFullscreen ? 'fullscreen-mode' : ''}`}>
      {/* 1. Header Control Bar */}
      <header className="quiz-engine-header card">
        <div className="header-left">
          <button type="button" className="button-link secondary sm-btn" onClick={onExitQuiz}>
            ✕ Exit
          </button>
          <div className="progress-info">
            <span className="question-counter">
              Question <strong>{currentIndex + 1}</strong> / {questions.length}
            </span>
            <div className="quiz-top-progress-bar">
              <div
                className="quiz-top-progress-fill"
                style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className="header-right">
          {initialTimer > 0 && (
            <div className="circular-timer-wrapper" title="Countdown Timer">
              <svg className="timer-ring-svg" viewBox="0 0 44 44">
                <circle className="ring-bg" cx="22" cy="22" r="20" />
                <circle
                  className="ring-fill"
                  cx="22"
                  cy="22"
                  r="20"
                  style={{ strokeDashoffset }}
                />
              </svg>
              <span className="timer-display-text">{formatTimer(timeLeft)}</span>
              <button
                type="button"
                className="timer-pause-btn"
                onClick={() => setIsPaused((prev) => !prev)}
                title={isPaused ? 'Resume Timer' : 'Pause Timer'}
              >
                {isPaused ? '▶' : '⏸'}
              </button>
            </div>
          )}

          <button
            type="button"
            className={`control-icon-btn ${flagged[currentQuestion.id] ? 'active' : ''}`}
            onClick={toggleFlagQuestion}
            title="Flag / Mark for Review"
          >
            🚩
          </button>

          <button
            type="button"
            className="control-icon-btn"
            onClick={() => setShowPalette((prev) => !prev)}
            title="Question Palette"
          >
            📱 Palette
          </button>

          <button type="button" className="control-icon-btn" onClick={toggleFullscreen} title="Toggle Fullscreen">
            {isFullscreen ? '↙' : '⛶'}
          </button>
        </div>
      </header>

      {/* 2. Main Question Stage & Palette Drawer */}
      <div className="quiz-engine-body">
        <main className="quiz-stage-card card stack animated-card">
          <div className="question-meta-bar">
            <span className="meta-badge topic-badge">📌 {currentQuestion.topic || 'General'}</span>
            <span className={`meta-badge diff-badge diff--${(currentQuestion.difficulty || 'medium').toLowerCase()}`}>
              {currentQuestion.difficulty || 'Medium'}
            </span>
            <span className="meta-badge time-badge">⏱️ {currentQuestion.estimatedTime || '30s'}</span>
            {currentQuestion.timestamp && (
              <span className="meta-badge timestamp-badge">🎥 Lecture {currentQuestion.timestamp}</span>
            )}
          </div>

          <h2 className="quiz-question-title">{currentQuestion.question}</h2>

          {/* Question Type Options Renderer */}
          <div className="quiz-options-wrapper">
            {currentQuestion.type === 'fill_blank' ? (
              <div className="fill-blank-input-group stack">
                <input
                  type="text"
                  placeholder="Type your answer here..."
                  value={answers[currentQuestion.id] || ''}
                  onChange={(e) => handleSelectAnswer(e.target.value)}
                  className="fill-blank-input"
                />
                {currentQuestion.options && (
                  <div className="options-suggestion-pills">
                    <small>Suggested options:</small>
                    {currentQuestion.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className="suggestion-pill"
                        onClick={() => handleSelectAnswer(opt)}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="options-grid">
                {(currentQuestion.options || ['Option A', 'Option B', 'Option C', 'Option D']).map((option, idx) => {
                  const qId = currentQuestion.id;
                  const isMulti = currentQuestion.type === 'multi_correct';
                  const isSelected = isMulti
                    ? (answers[qId] || []).includes(option)
                    : answers[qId] === option;

                  return (
                    <button
                      key={option}
                      type="button"
                      className={`quiz-option-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleSelectAnswer(option)}
                    >
                      <span className="option-shortcut-key">{idx + 1}</span>
                      <span className="option-radio-indicator">{isMulti ? (isSelected ? '☑' : '☐') : (isSelected ? '●' : '○')}</span>
                      <span className="option-text">{option}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Instant Practice Explanation Box */}
          {isPracticeMode && revealedExplanations[currentQuestion.id] && (
            <div className="practice-explanation-box card animated-card">
              <h4>💡 Instant Explanation</h4>
              <p>{currentQuestion.explanation}</p>
              {currentQuestion.timestamp && (
                <small className="timestamp-note">Reference: Lecture Timestamp {currentQuestion.timestamp}</small>
              )}
            </div>
          )}

          {/* Footer Controls */}
          <footer className="quiz-stage-footer">
            <div className="footer-left">
              <button
                type="button"
                className="button-link secondary sm-btn"
                onClick={handlePrev}
                disabled={currentIndex === 0}
              >
                ← Previous
              </button>
              <button type="button" className="button-link secondary sm-btn" onClick={handleSkip}>
                Skip
              </button>
            </div>

            <div className="footer-right">
              {isLastQuestion ? (
                <button type="button" className="button-link submit-final-btn" onClick={handleFinalSubmit}>
                  🏆 Finish & Submit Quiz
                </button>
              ) : (
                <button type="button" className="button-link" onClick={handleNext}>
                  Next Question →
                </button>
              )}
            </div>
          </footer>
        </main>

        {/* 3. Question Palette Drawer */}
        {showPalette && (
          <aside className="question-palette-drawer card animated-card">
            <div className="palette-header">
              <h4>Question Palette</h4>
              <button type="button" className="close-btn" onClick={() => setShowPalette(false)}>
                ✕
              </button>
            </div>

            <div className="palette-grid">
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const isAnswered = answers[q.id] !== undefined && answers[q.id] !== '';
                const isFlagged = flagged[q.id];

                let statusClass = 'unanswered';
                if (isCurrent) statusClass = 'current';
                else if (isFlagged) statusClass = 'flagged';
                else if (isAnswered) statusClass = 'answered';

                return (
                  <button
                    key={q.id}
                    type="button"
                    className={`palette-item ${statusClass}`}
                    onClick={() => {
                      setCurrentIndex(idx);
                      setShowPalette(false);
                    }}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="palette-legend">
              <span>
                <span className="dot current" /> Current
              </span>
              <span>
                <span className="dot answered" /> Answered
              </span>
              <span>
                <span className="dot flagged" /> Flagged
              </span>
              <span>
                <span className="dot unanswered" /> Unanswered
              </span>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

export default QuizPlayEngine;
