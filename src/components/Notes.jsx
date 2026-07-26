import React, { useState } from 'react';

function Notes({ topicSummaries, videoUrl = '' }) {
  const [note, setNote] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('React fundamentals');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGetAINote = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const cleanUrl = videoUrl || 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
      const generated = `Study Notes: ${selectedTopic}\n\n• Video Link: ${cleanUrl}\n• Key Insight: Detailed walkthrough on how ${selectedTopic} fits into the core syllabus.\n• Important Notes: Remember to check performance benchmarks and run automated tests. Keep components decoupled.\n• Summary: Solid explanation of state side-effects.`;
      setNote(generated);
      setIsGenerating(false);
    }, 800);
  };

  const handleSave = () => {
    alert(`Note saved for topic: ${selectedTopic}`);
  };

  return (
    <div className="card">
      <h3>Offline notes</h3>
      <p>Capture highlights tied to syllabus topics for later review.</p>
      
      <div style={{ display: 'flex', gap: '8px', marginBottom: 10 }}>
        <select
          value={selectedTopic}
          onChange={(e) => setSelectedTopic(e.target.value)}
          style={{ flex: 1, margin: 0 }}
        >
          {Object.keys(topicSummaries).map((topic) => (
            <option key={topic} value={topic}>{topic}</option>
          ))}
        </select>
        
        <button
          type="button"
          onClick={handleGetAINote}
          disabled={isGenerating}
          style={{ padding: '8px 14px', whiteSpace: 'nowrap', background: 'var(--primary-strong)' }}
        >
          {isGenerating ? 'Writing...' : 'Get your Note'}
        </button>
      </div>

      <textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={6}
        style={{ width: '100%' }}
        placeholder="Add a note for this topic or click 'Get your Note' to auto-generate..."
      />

      <button onClick={handleSave} style={{ marginTop: 10, width: '100%' }}>
        Save note
      </button>

      {note ? (
        <div className="handwritten-paper-container">
          <div className="handwritten-paper">
            {note}
          </div>
        </div>
      ) : (
        <p style={{ marginTop: 12, color: 'var(--muted)', fontSize: '0.88rem' }}>
          <strong>Linked summary:</strong> {topicSummaries[selectedTopic] ?? 'No summary available yet.'}
        </p>
      )}
    </div>
  );
}

export default Notes;
