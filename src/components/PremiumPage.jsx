import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api';
import TopNav from './TopNav';

function PremiumPage() {
  const [currentTier, setCurrentTier] = useState('Basic');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ success: '', error: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const authEmail = window.localStorage.getItem('authEmail');
      setEmail(authEmail || '');
      if (authEmail) {
        // Fetch current profile tier
        apiRequest(`/api/profile?email=${encodeURIComponent(authEmail)}`)
          .then((data) => {
            if (data?.user?.tier) {
              setCurrentTier(data.user.tier);
              window.localStorage.setItem('authTier', data.user.tier);
            }
          })
          .catch(() => {});
      }
    }
  }, []);

  const handleSubscribe = (tier) => {
    if (!email) {
      setStatus({ success: '', error: 'Please sign in or register to subscribe to a plan.' });
      return;
    }
    window.location.href = `/checkout.html?plan=${tier}`;
  };

  const plans = [
    {
      name: 'Basic',
      price: '$0',
      period: 'forever',
      description: 'Ideal for casual self-study and learning tracking.',
      features: [
        'Syllabus upload (.txt & paste text)',
        'Basic video matched coverage',
        'Standard MCQ quizzes',
        'Learning statistics tracking',
      ],
      badge: 'Current Free Plan',
      buttonText: 'Current Plan',
      isCurrent: currentTier === 'Basic',
      accentColor: 'gray',
    },
    {
      name: 'Plus',
      price: '$20',
      period: 'per month',
      description: 'Perfect for active students seeking deep AI interaction.',
      features: [
        'All Basic plan features',
        'PDF & Word syllabus parsing',
        'Full AI chatbot for transcript chat',
        'Custom FITB and T/F Quizzes',
        'Automatic notes and flashcards',
      ],
      badge: 'Popular Choice',
      buttonText: 'Upgrade to Plus',
      isCurrent: currentTier === 'Plus',
      accentColor: 'indigo',
    },
    {
      name: 'Pro',
      price: '$50',
      period: 'per month',
      description: 'The ultimate AI tutor for syllabus mastery and roadmaps.',
      features: [
        'All Plus plan features',
        'Personalized AI learning roadmaps',
        'Interactive SVG mind mapping',
        'Earn XP, badges & claim PDF Certificates',
        'Priority high-speed AI generation',
      ],
      badge: 'Expert Tier',
      buttonText: 'Upgrade to Pro',
      isCurrent: currentTier === 'Pro',
      accentColor: 'orange',
    },
  ];

  return (
    <div className="premium-page-shell">
      <TopNav active="premium" />

      <main className="premium-main animated-card">
        <section className="premium-hero">
          <p className="eyebrow">Unlock Full Potential</p>
          <h1>Elevate Your Learning with Premium AI</h1>
          <p className="hero-copy">
            Unlock advanced quizzes, personalized concept maps, customizable chatbot assistants, and official certificates to motivate your path forward.
          </p>
        </section>

        {status.success && <div className="status-success status-banner">{status.success}</div>}
        {status.error && <div className="status-error status-banner">{status.error}</div>}

        <div className="plans-grid">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={`plan-card plan-card--${plan.accentColor} card ${
                plan.isCurrent ? 'plan-card--active' : ''
              }`}
            >
              <div className="plan-badge">{plan.badge}</div>
              <h2 className="plan-name">{plan.name}</h2>
              <div className="plan-price-block">
                <span className="plan-price">{plan.price}</span>
                <span className="plan-period">/ {plan.period}</span>
              </div>
              <p className="plan-description">{plan.description}</p>
              
              <ul className="plan-features-list">
                {plan.features.map((f, idx) => (
                  <li key={idx}>
                    <span className="feature-check">✓</span>
                    {f}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                className={`plan-button button-link ${
                  plan.isCurrent ? 'secondary plan-button--active' : ''
                }`}
                disabled={loading || plan.isCurrent}
                onClick={() => handleSubscribe(plan.name)}
              >
                {plan.isCurrent ? 'Your Active Plan' : plan.buttonText}
              </button>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}

export default PremiumPage;
