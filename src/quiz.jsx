import React from 'react';
import ReactDOM from 'react-dom/client';
import QuizContainer from './components/Quiz/QuizContainer';
import TopNav from './components/TopNav';
import './styles.css';

function StandaloneQuizApp() {
  const authEmail = typeof window !== 'undefined' ? localStorage.getItem('authEmail') || '' : '';
  const storedAnalysisRaw = typeof window !== 'undefined' ? localStorage.getItem('latestAnalysisData') : null;
  let analysisData = null;

  try {
    if (storedAnalysisRaw) {
      analysisData = JSON.parse(storedAnalysisRaw);
    }
  } catch (e) {}

  return (
    <div className="quiz-page-shell" style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
      <TopNav active="quiz" />
      <div style={{ marginTop: '20px' }}>
        <QuizContainer
          analysisData={analysisData}
          authEmail={authEmail}
          onReplayVideo={() => {
            window.location.href = '/dashboard.html';
          }}
        />
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <StandaloneQuizApp />
  </React.StrictMode>
);
