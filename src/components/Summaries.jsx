import React from 'react';

function Summaries({ summaries }) {
  return (
    <div className="card">
      <h3>Smart summaries</h3>
      {summaries.map((item) => (
        <div key={item.topic} style={{ marginBottom: 12 }}>
          <strong>{item.topic}</strong>
          <p>{item.summary}</p>
        </div>
      ))}
    </div>
  );
}

export default Summaries;
