import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import HeroArtwork from './HeroArtwork';
import TopNav from './TopNav';

function LandingPage() {
  const [progress, setProgress] = useState([]);
  const [gamification, setGamification] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [userName, setUserName] = useState('');
  const authEmail = typeof window !== 'undefined' ? window.localStorage.getItem('authEmail') || '' : '';
  const isAuthenticated = Boolean(authEmail);
  const isFirstLogin = Boolean(typeof window !== 'undefined' && authEmail && window.localStorage.getItem(`is_first_login_${authEmail}`) === 'true');

  useEffect(() => {
    const currentEmail = window.localStorage.getItem('authEmail') || '';
    setUserName(window.localStorage.getItem('authName') || 'Learner');

    const loadStats = async () => {
      try {
        const [progressData, gamificationData] = await Promise.all([
          apiRequest(`/api/progress?email=${encodeURIComponent(currentEmail)}`),
          apiRequest(`/api/gamification?email=${encodeURIComponent(currentEmail)}`),
        ]);
        setProgress(progressData.progress || []);
        setGamification(gamificationData);
      } catch {
        setStatusMessage('Live stats are syncing in the background.');
      }
    };

    loadStats();
  }, []);

  const latestProgressPct = progress.length && progress[progress.length - 1] > 0 ? progress[progress.length - 1] : 0;
  const displayStreakDays = gamification?.streak ?? (isFirstLogin ? 1 : 1);

  return (
    <div className="landing-shell">
      <div className="landing-ambient" aria-hidden="true">
        <span className="landing-ambient__orb landing-ambient__orb--one" />
        <span className="landing-ambient__orb landing-ambient__orb--two" />
        <span className="landing-ambient__orb landing-ambient__orb--three" />
        <svg className="landing-ambient__diagram" viewBox="0 0 1200 520" preserveAspectRatio="none">
          <path d="M60 420C180 340 260 360 380 280C500 200 620 170 760 210C900 250 970 170 1140 80" />
          <path d="M120 90C250 160 340 145 480 210C620 275 735 300 850 250C975 196 1050 210 1140 300" />
          <path d="M170 460C300 370 420 350 520 270C620 190 770 160 900 200C1020 232 1090 280 1180 350" />
          <circle cx="60" cy="420" r="7" />
          <circle cx="380" cy="280" r="7" />
          <circle cx="760" cy="210" r="7" />
          <circle cx="1140" cy="80" r="7" />
          <circle cx="120" cy="90" r="7" />
          <circle cx="480" cy="210" r="7" />
          <circle cx="850" cy="250" r="7" />
          <circle cx="1140" cy="300" r="7" />
        </svg>
      </div>

      <TopNav active="home" isAuthenticated={isAuthenticated} userName={userName} />

      <section className="hero landing-hero hero--split animated-card">
        <div className="hero-content">
          <p className="eyebrow">Modern study companion</p>
          <h1>
            {isAuthenticated
              ? isFirstLogin
                ? `Welcome to LearnVerse, ${userName}!`
                : `Welcome back, ${userName}.`
              : 'Beautiful learning flow for students, teachers, and parents.'}
          </h1>
          <p className="hero-copy">LearnVerse Learning Studio turns messy study notes into a polished learning system with syllabus tracking, intelligent feedback, progress insights, and motivating milestones.</p>
          <div className="hero-actions">
            {isAuthenticated ? (
              <>
                <a className="button-link" href="/dashboard.html">Start your journey</a>
                <a className="button-link secondary" href="/profile.html">Edit profile</a>
              </>
            ) : (
              <>
                <a className="button-link" href="/signup.html">Create account</a>
                <a className="button-link secondary" href="/login.html">Sign in</a>
              </>
            )}
          </div>
          <div className="hero-metrics">
            <div className="metric-card">
              <strong>{userName}</strong>
              <span>Personalized greeting</span>
            </div>
            <div className="metric-card">
              <strong>{displayStreakDays} day{displayStreakDays === 1 ? '' : 's'}</strong>
              <span>Learning streak</span>
            </div>
            <div className="metric-card">
              <strong>{latestProgressPct}%</strong>
              <span>Recent progress</span>
            </div>
          </div>
        </div>

        <div className="hero-card hero-card-highlight">
          <HeroArtwork variant="landing" />
          <h3>What makes it different</h3>
          <ul className="icon-list icon-list--spark">
            <li>Track study topics, transcripts, and video-based learning together.</li>
            <li>See progress, badges, quizzes, and summaries in one polished place.</li>
            <li>Switch between light and dark themes with smooth transitions.</li>
          </ul>
          <div className="hero-badges">
            <span className="badge">Streak {displayStreakDays} day{displayStreakDays === 1 ? '' : 's'}</span>
            <span className="badge">{gamification?.badges?.join(' · ') || 'New learner'}</span>
            <span className="badge">Progress {latestProgressPct}%</span>
          </div>
          {statusMessage ? <p className="helper-text">{statusMessage}</p> : null}
        </div>
      </section>

      <section id="about" className="section-block animated-card">
        <div className="section-heading">
          <p className="eyebrow">About</p>
          <h2>A structured, attractive workspace for modern learning.</h2>
        </div>
        <div className="about-grid">
          <article className="card feature-card">
            <h3>Purpose-built for clarity</h3>
            <p>Organize what you need to learn, what you already know, and what needs another pass with a calm, professional interface.</p>
          </article>
          <article className="card feature-card">
            <h3>Designed for momentum</h3>
            <p>Progress feedback, achievement badges, and quiz prompts make the whole app feel active and rewarding instead of static.</p>
          </article>
          <article className="card feature-card">
            <h3>For every role</h3>
            <p>Students, teachers, and parents can all use the same platform while seeing the right information for their workflow.</p>
          </article>
        </div>
      </section>

      <section id="features" className="section-block animated-card">
        <div className="section-heading">
          <p className="eyebrow">Features</p>
          <h2>Everything is organized into clear, polished sections.</h2>
        </div>
        <div className="feature-grid feature-grid--expanded">
          <article className="card feature-card feature-card--accent">
            <span className="section-icon section-icon--blue">↗</span>
            <h3>Smart syllabus mapping</h3>
            <p>Paste topics once and use them across your video analysis, summaries, and progress workflow.</p>
          </article>
          <article className="card feature-card feature-card--accent">
            <span className="section-icon section-icon--violet">★</span>
            <h3>Motivation and badges</h3>
            <p>Streaks and leaderboard cards add a more lively, game-like feel without losing professionalism.</p>
          </article>
          <article className="card feature-card feature-card--accent">
            <span className="section-icon section-icon--teal">◐</span>
            <h3>Responsive analytics</h3>
            <p>Progress cards, charts, and summaries help every page feel structured and useful at a glance.</p>
          </article>
        </div>
      </section>

      <section className="section-block animated-card">
        <div className="section-heading">
          <p className="eyebrow">How it works</p>
          <h2>Simple flow. Strong visuals. Clear outcomes.</h2>
        </div>
        <div className="steps-grid">
          <article className="card step-card">
            <strong>01</strong>
            <h3>Sign up or sign in</h3>
            <p>Create your account and get a tailored dashboard instantly.</p>
          </article>
          <article className="card step-card">
            <strong>02</strong>
            <h3>Add study content</h3>
            <p>Upload syllabus topics and paste a YouTube link to analyze.</p>
          </article>
          <article className="card step-card">
            <strong>03</strong>
            <h3>Review the result</h3>
            <p>Use quizzes, summaries, and analytics to decide what to learn next.</p>
          </article>
        </div>
      </section>

      <section id="contact" className="section-block animated-card contact-section">
        <div className="contact-section__intro">
          <div className="section-heading contact-section__heading">
            <p className="eyebrow">Contact</p>
            <h2>We&apos;d love to hear from you</h2>
            <p className="contact-section__lead">
              Questions about LearnVerse, partnerships, or support — our team typically responds within one business day.
            </p>
          </div>
        </div>

        <div className="contact-layout">
          <aside className="contact-info">
            <div className="contact-info__panel">
              <span className="contact-info__icon" aria-hidden="true">✉</span>
              <h3>Reach our team</h3>
              <p>
                Whether you&apos;re a student, educator, or institution — we&apos;re here to help you get the most out of LearnVerse.
              </p>
            </div>

            <ul className="contact-details">
              <li className="contact-detail">
                <span className="contact-detail__label">Email</span>
                <a href="mailto:support@learnverse.com" className="contact-detail__value">support@learnverse.com</a>
              </li>
              <li className="contact-detail">
                <span className="contact-detail__label">Response time</span>
                <span className="contact-detail__value">Within 24 hours</span>
              </li>
              <li className="contact-detail">
                <span className="contact-detail__label">Support hours</span>
                <span className="contact-detail__value">Mon – Fri, 9:00 AM – 6:00 PM IST</span>
              </li>
            </ul>

            <div className="contact-trust">
              <span className="contact-trust__badge">Secure &amp; private</span>
              <span className="contact-trust__badge">No spam, ever</span>
            </div>
          </aside>

          <div className="contact-form-card card">
            <div className="contact-form-card__header">
              <h3>Send us a message</h3>
              <p>Fill out the form and we&apos;ll get back to you shortly.</p>
            </div>
            <form
              className="contact-form"
              onSubmit={(e) => {
                e.preventDefault();
                alert("Thank you for contacting LearnVerse Learning Studio! We'll reply within 24 hours.");
                e.target.reset();
              }}
            >
              <div className="grid-2 contact-form__row">
                <div className="form-group">
                  <label htmlFor="contact-name">Full name</label>
                  <input id="contact-name" type="text" placeholder="Jane Doe" required />
                </div>
                <div className="form-group">
                  <label htmlFor="contact-email">Email address</label>
                  <input id="contact-email" type="email" placeholder="jane@school.edu" required />
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="contact-subject">Subject</label>
                <select id="contact-subject" defaultValue="general" required>
                  <option value="general">General inquiry</option>
                  <option value="support">Technical support</option>
                  <option value="partnership">Partnership &amp; schools</option>
                  <option value="billing">Billing &amp; premium</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="contact-message">Message</label>
                <textarea
                  id="contact-message"
                  rows="5"
                  placeholder="Tell us how we can help you..."
                  required
                />
              </div>
              <button type="submit" className="button-link contact-form__submit">
                Send message
              </button>
            </form>
          </div>
        </div>
      </section>

    </div>
  );
}

export default LandingPage;
