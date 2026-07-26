import React, { useState } from 'react';
import QuizSettings from './QuizSettings';
import QuizPlayEngine from './QuizPlayEngine';
import QuizReport from './QuizReport';
import QuizAnswerReview from './QuizAnswerReview';
import QuizAnalytics from './QuizAnalytics';
import { generateQuizFromAnalysis } from './quizGenerator';
import { apiRequest } from '../../api';

function QuizContainer({ analysisData, authEmail, onReplayVideo, onAddXP }) {
  const [viewState, setViewState] = useState('SETTINGS'); // 'SETTINGS', 'PLAY', 'REPORT', 'REVIEW', 'ANALYTICS'
  const [currentQuizQuestions, setCurrentQuizQuestions] = useState([]);
  const [activeSettings, setActiveSettings] = useState({});
  const [lastResult, setLastResult] = useState(null);

  const { topics = [], matched = [], missing = [] } = analysisData || {};
  const hasAnalysisData = (topics && topics.length > 0) || (matched && matched.length > 0) || (missing && missing.length > 0);

  // 1. Strict Enforcement: Require Lecture Analysis Data
  if (!hasAnalysisData) {
    return (
      <div className="quiz-empty-lock-card card text-center animated-card">
        <span className="lock-icon" style={{ fontSize: '3.5rem' }}>🔒</span>
        <h2>No Analyzed Lecture Found</h2>
        <p className="lock-message" style={{ margin: '14px 0 22px', fontSize: '1.05rem', color: 'var(--muted)' }}>
          Please analyze a lecture first to generate AI-powered quizzes.
        </p>
        <div className="lock-actions">
          <button
            type="button"
            className="button-link"
            onClick={() => {
              const analyzeTabBtn = document.querySelector('.sidebar-item[onClick*="analyze"]') || document.querySelector('a[href="/dashboard.html"]');
              if (analyzeTabBtn) analyzeTabBtn.click();
              else window.location.href = '/dashboard.html';
            }}
          >
            📚 Go to Analyze Section
          </button>
        </div>
      </div>
    );
  }

  // 2. Start Quiz Handler
  const handleStartQuiz = (settings) => {
    setActiveSettings(settings);
    const questions = generateQuizFromAnalysis(analysisData, settings);
    setCurrentQuizQuestions(questions);
    setViewState('PLAY');
  };

  // 3. Finish Quiz Handler
  const handleFinishQuiz = async (resultData) => {
    setLastResult(resultData);
    setViewState('REPORT');
    if (onAddXP) onAddXP(100);

    // Save attempt to Backend / Database
    try {
      await apiRequest('/api/quiz/save_attempt', {
        method: 'POST',
        body: JSON.stringify({
          email: authEmail || localStorage.getItem('authEmail') || '',
          video_url: analysisData?.videoUrl || '',
          score: resultData.score,
          total_questions: resultData.total,
          percentage: resultData.percentage,
          mode: activeSettings.mode || 'mixed',
          time_taken_seconds: resultData.timeSpentSeconds || 0,
          accuracy_percentage: resultData.percentage,
          topic_performance: resultData.topicStats || {},
          weak_topics: resultData.weakTopics || [],
          strong_topics: resultData.strongTopics || [],
        }),
      });
    } catch (e) {
      console.error('Failed to persist quiz attempt in database', e);
    }
  };

  return (
    <div className="quiz-tab-shell">
      {viewState === 'SETTINGS' && (
        <QuizSettings
          analysisData={analysisData}
          weakTopicsList={lastResult?.weakTopics || []}
          onStartQuiz={handleStartQuiz}
          onOpenAnalytics={() => setViewState('ANALYTICS')}
        />
      )}

      {viewState === 'PLAY' && (
        <QuizPlayEngine
          questions={currentQuizQuestions}
          settings={activeSettings}
          onFinishQuiz={handleFinishQuiz}
          onExitQuiz={() => setViewState('SETTINGS')}
        />
      )}

      {viewState === 'REPORT' && (
        <QuizReport
          resultData={lastResult}
          onOpenReview={() => setViewState('REVIEW')}
          onOpenSettings={() => setViewState('SETTINGS')}
          onOpenAnalytics={() => setViewState('ANALYTICS')}
        />
      )}

      {viewState === 'REVIEW' && (
        <QuizAnswerReview
          questions={lastResult?.questions || currentQuizQuestions}
          userAnswers={lastResult?.answers || {}}
          onBackToReport={() => setViewState('REPORT')}
          onReplayVideo={onReplayVideo}
        />
      )}

      {viewState === 'ANALYTICS' && (
        <QuizAnalytics
          authEmail={authEmail}
          onBackToSettings={() => setViewState('SETTINGS')}
        />
      )}
    </div>
  );
}

export default QuizContainer;
