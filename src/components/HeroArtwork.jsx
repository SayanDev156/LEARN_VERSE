import React from 'react';

const artworkPresets = {
  landing: {
    title: 'Momentum map',
    subtitle: 'Visualize progress with a clear learning path.',
    stats: [
      { label: 'Focus', value: 'High' },
      { label: 'Streak', value: '12d' },
      { label: 'Clarity', value: '92%' },
    ],
    cardLabel: 'Learning path',
    accent: 'landing',
  },
  auth: {
    title: 'Secure entry',
    subtitle: 'Fast sign in with a polished, reassuring flow.',
    stats: [
      { label: 'Access', value: 'Safe' },
      { label: 'Setup', value: 'Quick' },
      { label: 'Style', value: 'Premium' },
    ],
    cardLabel: 'Verified login',
    accent: 'auth',
  },
  profile: {
    title: 'Identity studio',
    subtitle: 'Keep your profile polished and up to date.',
    stats: [
      { label: 'Name', value: 'Live' },
      { label: 'Role', value: 'Editable' },
      { label: 'Sync', value: 'Active' },
    ],
    cardLabel: 'Profile status',
    accent: 'profile',
  },
  dashboard: {
    title: 'Insight engine',
    subtitle: 'Track coverage, quiz readiness, and momentum.',
    stats: [
      { label: 'Coverage', value: '78%' },
      { label: 'Quizzes', value: 'Ready' },
      { label: 'Trend', value: 'Rising' },
    ],
    cardLabel: 'Learning analytics',
    accent: 'dashboard',
  },
};

function HeroArtwork({ variant = 'landing' }) {
  const preset = artworkPresets[variant] || artworkPresets.landing;

  return (
    <div className={`hero-art hero-art--${preset.accent}`} aria-hidden="true">
      <div className="hero-art__glow hero-art__glow--one" />
      <div className="hero-art__glow hero-art__glow--two" />
      <svg className="hero-art__svg" viewBox="0 0 360 260" role="presentation">
        <defs>
          <linearGradient id={`hero-gradient-${preset.accent}`} x1="0%" x2="100%" y1="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.95)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.16)" />
          </linearGradient>
        </defs>
        <rect x="18" y="18" width="324" height="224" rx="30" fill={`url(#hero-gradient-${preset.accent})`} opacity="0.12" />
        <path d="M58 178C86 150 110 160 137 135C164 110 192 87 221 96C248 105 275 143 304 104" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M58 178C86 150 110 160 137 135C164 110 192 87 221 96C248 105 275 143 304 104V214H58Z" fill="rgba(255,255,255,0.12)" />
        <circle cx="137" cy="135" r="8" fill="#ffffff" />
        <circle cx="221" cy="96" r="8" fill="#ffffff" />
        <circle cx="304" cy="104" r="8" fill="#ffffff" />
        <rect x="40" y="40" width="94" height="34" rx="16" fill="rgba(255,255,255,0.22)" />
        <rect x="228" y="40" width="94" height="34" rx="16" fill="rgba(255,255,255,0.16)" />
        <rect x="58" y="214" width="112" height="18" rx="9" fill="rgba(255,255,255,0.14)" />
        <rect x="188" y="214" width="124" height="18" rx="9" fill="rgba(255,255,255,0.2)" />
      </svg>

      <div className="hero-art__panel hero-art__panel--top">
        <span>{preset.cardLabel}</span>
        <strong>{preset.title}</strong>
      </div>

      <div className="hero-art__panel hero-art__panel--bottom">
        <p>{preset.subtitle}</p>
        <div className="hero-art__stats">
          {preset.stats.map((stat) => (
            <span key={stat.label}>
              <strong>{stat.value}</strong>
              <small>{stat.label}</small>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default HeroArtwork;