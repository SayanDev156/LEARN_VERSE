import React from 'react';

function buildPath(values, width, height, paddingLeft, paddingRight, paddingTop, paddingBottom) {
  if (!values.length) {
    return '';
  }

  const maxValue = Math.max(...values, 1);
  const plotWidth = width - paddingLeft - paddingRight;
  const plotHeight = height - paddingTop - paddingBottom;
  const xStep = plotWidth / Math.max(values.length - 1, 1);

  return values
    .map((value, index) => {
      const x = paddingLeft + index * xStep;
      const y = (height - paddingBottom) - (value / maxValue) * plotHeight;
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

function MiniTrendChart({ title, subtitle, values = [], color = 'blue', metrics = [] }) {
  const width = 320;
  const height = 150;
  
  // Custom paddings to make space for X & Y axes and ticks
  const paddingLeft = 35;
  const paddingRight = 20;
  const paddingTop = 15;
  const paddingBottom = 25;

  const maxValue = Math.max(...values, 1);
  const path = buildPath(values, width, height, paddingLeft, paddingRight, paddingTop, paddingBottom);

  const plotWidth = width - paddingLeft - paddingRight;
  const plotHeight = height - paddingTop - paddingBottom;

  return (
    <div className={`mini-trend mini-trend--${color}`}>
      <div className="mini-trend__header">
        <div>
          <p>{title}</p>
          <strong>{subtitle}</strong>
        </div>
        <span className="mini-trend__badge">Live</span>
      </div>

      <svg className="mini-trend__svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title}>
        <defs>
          <linearGradient id={`mini-trend-gradient-${color}`} x1="0%" x2="100%" y1="0%" y2="0%">
            <stop offset="0%" stopColor="rgba(59,130,246,0.2)" />
            <stop offset="100%" stopColor="rgba(249,115,22,0.14)" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        <line className="chart-grid-line" x1={paddingLeft} y1={paddingTop} x2={width - paddingRight} y2={paddingTop} />
        <line className="chart-grid-line" x1={paddingLeft} y1={paddingTop + plotHeight / 2} x2={width - paddingRight} y2={paddingTop + plotHeight / 2} />
        <line className="chart-grid-line" x1={paddingLeft} y1={height - paddingBottom} x2={width - paddingRight} y2={height - paddingBottom} />

        {/* Y Axis line */}
        <line className="chart-axis-line" x1={paddingLeft} y1={paddingTop} x2={paddingLeft} y2={height - paddingBottom} />
        
        {/* X Axis line */}
        <line className="chart-axis-line" x1={paddingLeft} y1={height - paddingBottom} x2={width - paddingRight} y2={height - paddingBottom} />

        {/* Y Axis tick labels */}
        <text className="chart-axis-text" x={paddingLeft - 6} y={paddingTop + 3} textAnchor="end">{maxValue}%</text>
        <text className="chart-axis-text" x={paddingLeft - 6} y={paddingTop + plotHeight / 2 + 3} textAnchor="end">{Math.round(maxValue / 2)}%</text>
        <text className="chart-axis-text" x={paddingLeft - 6} y={height - paddingBottom + 3} textAnchor="end">0%</text>

        {/* Path area fill */}
        {path && (
          <path
            d={`${path} L ${width - paddingRight} ${height - paddingBottom} L ${paddingLeft} ${height - paddingBottom} Z`}
            fill={`url(#mini-trend-gradient-${color})`}
            opacity="0.32"
          />
        )}

        {/* Path stroke line */}
        {path && (
          <path
            d={path}
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Value circles & X Axis ticks */}
        {values.map((value, index) => {
          const xStep = plotWidth / Math.max(values.length - 1, 1);
          const x = paddingLeft + index * xStep;
          const y = (height - paddingBottom) - (value / maxValue) * plotHeight;
          
          return (
            <g key={`${value}-${index}`}>
              {/* Point Circle */}
              <circle cx={x} cy={y} r="4.5" fill="#ffffff" stroke="currentColor" strokeWidth="3" />
              
              {/* X Axis label tick */}
              <text className="chart-axis-text" x={x} y={height - 8} textAnchor="middle">
                {`V${index + 1}`}
              </text>
              
              {/* Tick marker line */}
              <line x1={x} y1={height - paddingBottom} x2={x} y2={height - paddingBottom + 3} stroke="var(--muted)" strokeWidth="1" />
            </g>
          );
        })}
      </svg>

      {metrics.length ? (
        <div className="mini-trend__metrics">
          {metrics.map((metric) => (
            <span key={metric.label}>
              <strong className="metric-value-highlight">{metric.value}</strong>
              <small className="metric-label-highlight">{metric.label}</small>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default MiniTrendChart;