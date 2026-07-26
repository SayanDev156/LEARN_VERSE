import React, { useState } from 'react';
import { apiRequest } from '../api';
import HeroArtwork from './HeroArtwork';
import TopNav from './TopNav';
import GoogleAuthButton from './GoogleAuthButton';

function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');
    setIsSubmitting(true);

    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(form),
      });

      localStorage.setItem('authEmail', data.user.email || form.email.trim().toLowerCase());
      localStorage.setItem('authName', data.user.name);
      localStorage.setItem('authRole', data.user.role || 'Student');
      localStorage.setItem('authTier', data.user.tier || 'Basic');

      setMessage(data.message || 'Login successful');
      window.location.href = '/dashboard.html';
    } catch (err) {
      setError(err.message || 'Unable to log in right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <TopNav active="login" />

      <section className="auth-layout animated-card">
        <div className="auth-layout__panel auth-layout__panel--promo">
          <p className="eyebrow">Secure access</p>
          <h1>Sign in to a polished learning workspace.</h1>
          <p className="hero-copy">Continue where you left off with your dashboard, profile, quiz progress, and study insights all in one place.</p>
          <HeroArtwork variant="auth" />
          <div className="auth-points">
            <div className="auth-point">
              <strong>Clean workflow</strong>
              <span>No clutter, just a focused sign-in experience.</span>
            </div>
            <div className="auth-point">
              <strong>Fast access</strong>
              <span>Return to your personalized study dashboard instantly.</span>
            </div>
          </div>
        </div>

        <div className="auth-layout__panel auth-layout__panel--form card auth-card">
          <div className="auth-toggle-tabs">
            <a href="/login.html" className="auth-toggle-tab active">Sign In</a>
            <a href="/signup.html" className="auth-toggle-tab">Sign Up</a>
          </div>
          <p className="eyebrow">Welcome back</p>
          <h2>Login</h2>
          <p className="auth-lead">Pick up your learning journey and keep improving with every lecture.</p>
          
          <GoogleAuthButton
            buttonText="Continue with Google"
            onSuccess={(user) => {
              setMessage('Google authentication successful!');
              window.location.href = '/index.html';
            }}
            onError={(err) => setError(err)}
          />

          <div className="auth-divider">
            <span>OR EMAIL SIGN IN</span>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label>Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="name@example.com" required />
            <label>Password</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="••••••••" required />
            <button type="submit" className="form-button" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in...' : 'Login'}
            </button>
          </form>
          <p className="helper-text">Your login is verified against the backend user store so your details stay safe.</p>
          {message ? <p className="status-success">{message}</p> : null}
          {error ? <p className="status-error">{error}</p> : null}
          <p className="auth-switch">
            New here? <a href="/signup.html">Create an account</a>
          </p>
          <p className="auth-switch">
            <a href="/index.html">Back to landing page</a>
          </p>
        </div>
      </section>
    </div>
  );
}

export default LoginPage;
