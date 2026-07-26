import React, { useState } from 'react';

function SyllabusUpload({ topics, onTopicsChange, plain }) {
  const [draft, setDraft] = useState(topics.join('\n'));

  const handleSave = () => {
    const nextTopics = draft.split('\n').map((item) => item.trim()).filter(Boolean);
    onTopicsChange(nextTopics);
  };

  return (
    <div className={plain ? "input-section" : "card"}>
      <h3>Syllabus upload</h3>
      <p className="helper-text">Paste your course topics or upload a list to align video content to your learning plan.</p>
      <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={4} style={{ width: '100%' }} />
      <button onClick={handleSave} style={{ marginTop: 10 }}>Save syllabus</button>
      <ul style={{ marginTop: 12 }}>
        {topics.map((topic) => <li key={topic}>{topic}</li>)}
      </ul>
    </div>
  );
}

export default SyllabusUpload;
