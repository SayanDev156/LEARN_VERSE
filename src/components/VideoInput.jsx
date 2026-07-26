import React, { useState } from 'react';

function VideoInput({ onAnalyze, plain }) {
  const [url, setUrl] = useState('');

  return (
    <div className={plain ? "input-section" : "card"}>
      <h3>Video input</h3>
      <p className="helper-text">Paste a YouTube link to get transcript-based topic matching feedback.</p>
      <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." style={{ width: '100%', marginBottom: 10 }} />
      <button onClick={() => onAnalyze(url)} style={{ width: '100%' }}>Analyze video</button>
    </div>
  );
}

export default VideoInput;
