import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api';

function MindMap({ topics = [], email = '' }) {
  const [nodes, setNodes] = useState([]);
  const [explanation, setExplanation] = useState('');
  const [loadingNode, setLoadingNode] = useState(null);

  useEffect(() => {
    if (topics.length > 0 && email) {
      const formData = new FormData();
      topics.forEach(t => formData.append('topics', t));
      formData.append('email', email);

      apiRequest('/api/generate_mindmap', {
        method: 'POST',
        body: formData,
      })
        .then((data) => {
          if (data?.nodes) {
            setNodes(data.nodes);
          }
        })
        .catch(() => {
          // Fallback nodes if backend fails
          const fallback = [
            { id: 'root', label: 'Syllabus Overview', x: 400, y: 200, parent: null },
            ...topics.slice(0, 6).map((t, idx) => ({
              id: `node_${idx}`,
              label: t,
              x: 400 + (idx % 2 === 0 ? -180 : 180),
              y: 200 + (-80 + (Math.floor(idx / 2) * 80)),
              parent: 'root'
            }))
          ];
          setNodes(fallback);
        });
    }
  }, [topics, email]);

  const handleNodeClick = (nodeLabel) => {
    if (!email) return;
    setLoadingNode(nodeLabel);
    setExplanation('');

    const formData = new FormData();
    formData.append('concept', nodeLabel);
    formData.append('email', email);

    apiRequest('/api/explain_concept', {
      method: 'POST',
      body: formData,
    })
      .then((data) => {
        if (data?.explanation) {
          setExplanation(data.explanation);
        }
      })
      .catch(() => {
        setExplanation(`### ${nodeLabel}\n\nFailed to load detailed AI explanation. Please try again.`);
      })
      .finally(() => {
        setLoadingNode(null);
      });
  };

  if (!topics || topics.length === 0) {
    return (
      <div className="mindmap-empty">
        <p>Please upload a syllabus to view your interactive study mind map.</p>
      </div>
    );
  }

  return (
    <div className="mindmap-container stack">
      <div className="panel-header-row">
        <h3>🧠 Interactive Topic Mind Map</h3>
        <p className="helper-text">Click on any node to view a detailed AI explanation</p>
      </div>

      <div className="mindmap-layout">
        {/* SVG Mind Map */}
        <div className="mindmap-canvas-card card">
          <svg className="mindmap-svg" viewBox="0 0 800 400" width="100%" height="100%">
            {/* Draw connection lines */}
            {nodes.map((node) => {
              if (!node.parent) return null;
              const parentNode = nodes.find(n => n.id === node.parent);
              if (!parentNode) return null;
              return (
                <line
                  key={`line-${node.id}`}
                  x1={parentNode.x}
                  y1={parentNode.y}
                  x2={node.x}
                  y2={node.y}
                  stroke="var(--primary)"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                  opacity="0.6"
                />
              );
            })}

            {/* Draw nodes */}
            {nodes.map((node) => {
              const isRoot = !node.parent;
              return (
                <g 
                  key={node.id} 
                  className={`mindmap-node-group ${isRoot ? 'root-node' : 'child-node'}`}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => handleNodeClick(node.label)}
                >
                  <circle
                    r={isRoot ? 45 : 32}
                    fill={isRoot ? 'var(--primary-strong)' : 'var(--surface-strong)'}
                    stroke={isRoot ? 'var(--primary)' : 'var(--primary)'}
                    strokeWidth="3"
                    className="mindmap-node-circle"
                  />
                  <text
                    textAnchor="middle"
                    dy=".3em"
                    fill={isRoot ? '#ffffff' : 'var(--text)'}
                    fontSize={isRoot ? '12px' : '10px'}
                    fontWeight="bold"
                    className="mindmap-node-text"
                  >
                    {node.label.length > 12 ? `${node.label.slice(0, 10)}...` : node.label}
                  </text>
                  <title>{node.label}</title>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Detailed Explanation Side Panel */}
        <div className="mindmap-explanation-card card">
          <h4>Concept Explainer</h4>
          {loadingNode ? (
            <div className="explanation-loader">
              <span className="spinner">⌛</span> Explaining <strong>{loadingNode}</strong>...
            </div>
          ) : explanation ? (
            <div className="explanation-content markdown-body">
              {explanation.split('\n').map((line, idx) => {
                if (line.startsWith('###')) {
                  return <h3 key={idx} className="explanation-title">{line.replace('###', '').trim()}</h3>;
                }
                if (line.startsWith('####')) {
                  return <h4 key={idx} className="explanation-subtitle">{line.replace('####', '').trim()}</h4>;
                }
                if (line.startsWith('-')) {
                  return <li key={idx} className="explanation-li">{line.replace('-', '').trim()}</li>;
                }
                if (line.startsWith('```')) {
                  return null; // hide raw code tags for cleanliness
                }
                return <p key={idx} className="explanation-p">{line}</p>;
              })}
            </div>
          ) : (
            <div className="explanation-placeholder">
              <p>Select any bubble on the map to query the AI assistant for definitions, examples, and modulations.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MindMap;
