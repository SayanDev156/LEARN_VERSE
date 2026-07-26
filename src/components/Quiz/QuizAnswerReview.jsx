import React from 'react';

function QuizAnswerReview({ questions, userAnswers, onBackToReport, onReplayVideo }) {
  return (
    <div className="quiz-review-shell animated-card">
      <div className="review-header-card card">
        <div>
          <h2>📖 Detailed Answer Review</h2>
          <p className="helper-text">
            Compare your responses with verified explanations and lecture timestamp references.
          </p>
        </div>
        <button type="button" className="button-link secondary sm-btn" onClick={onBackToReport}>
          ← Back to Report
        </button>
      </div>

      <div className="review-questions-list stack">
        {questions.map((q, idx) => {
          const userAns = userAnswers[q.id];
          let isCorrect = false;

          if (q.type === 'multi_correct') {
            const correctSet = new Set(q.correctAnswer.map((i) => q.options[i]));
            const userSet = new Set(userAns || []);
            isCorrect = correctSet.size === userSet.size && [...correctSet].every((v) => userSet.has(v));
          } else if (q.type === 'fill_blank') {
            isCorrect = (userAns || '').toString().trim().toLowerCase() === q.correctAnswer.toString().trim().toLowerCase();
          } else if (q.type === 'mcq' || q.type === 'true_false') {
            const expected = typeof q.correctAnswer === 'number' ? q.options[q.correctAnswer] : q.correctAnswer;
            isCorrect = userAns === expected;
          } else {
            isCorrect = !!userAns;
          }

          const expectedDisplay = typeof q.correctAnswer === 'number' ? q.options[q.correctAnswer] : Array.isArray(q.correctAnswer) ? q.correctAnswer.map((i) => q.options[i]).join(', ') : q.correctAnswer;

          const userAnsDisplay = Array.isArray(userAns) ? userAns.join(', ') : userAns || 'Skipped / Unanswered';

          return (
            <div key={q.id} className={`review-question-card card ${isCorrect ? 'correct-border' : 'wrong-border'}`}>
              <div className="review-q-header">
                <span className="q-number-pill">Q{idx + 1}</span>
                <span className="topic-pill">📌 {q.topic}</span>
                {q.timestamp && <span className="timestamp-pill">🎥 Timestamp: {q.timestamp}</span>}
                <span className={`status-badge ${isCorrect ? 'success' : 'danger'}`}>
                  {isCorrect ? '✓ Correct' : userAns ? '✕ Incorrect' : '⏸ Skipped'}
                </span>
              </div>

              <h3 className="q-text">{q.question}</h3>

              <div className="answers-comparison-box">
                <div className={`answer-line ${isCorrect ? 'user-correct' : 'user-wrong'}`}>
                  <strong>Your Answer:</strong> <span>{userAnsDisplay}</span>
                </div>

                {!isCorrect && (
                  <div className="answer-line correct-answer-line">
                    <strong>Correct Answer:</strong> <span>{expectedDisplay}</span>
                  </div>
                )}
              </div>

              <div className="explanation-box card">
                <h4>💡 Detailed Explanation:</h4>
                <p>{q.explanation}</p>

                {q.timestamp && (
                  <div className="replay-action-row">
                    <button
                      type="button"
                      className="button-link secondary sm-btn replay-btn"
                      onClick={() => onReplayVideo && onReplayVideo(q.timestamp)}
                    >
                      ▶ Replay Lecture Video at {q.timestamp}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="review-footer-actions">
        <button type="button" className="button-link" onClick={onBackToReport}>
          ← Back to Performance Report
        </button>
      </div>
    </div>
  );
}

export default QuizAnswerReview;
