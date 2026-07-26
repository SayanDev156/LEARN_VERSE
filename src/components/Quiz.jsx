import React from 'react';
import QuizContainer from './Quiz/QuizContainer';

function Quiz({ analysisData, authEmail, onReplayVideo, questions }) {
  // If analysisData is passed directly or questions provided
  const effectiveAnalysis = analysisData || {
    topics: (questions || []).map((q) => q.topic || q.question.slice(0, 20)),
    matched: [],
    missing: [],
  };

  return (
    <QuizContainer
      analysisData={effectiveAnalysis}
      authEmail={authEmail}
      onReplayVideo={onReplayVideo}
    />
  );
}

export default Quiz;
