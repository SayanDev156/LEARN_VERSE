import React, { useState } from 'react';
import { apiRequest } from '../api';
import HeroArtwork from './HeroArtwork';
import TopNav from './TopNav';
import GoogleAuthButton from './GoogleAuthButton';

function SignupPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'Student' });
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
      const data = await apiRequest('/api/auth/signup', {
        method: 'POST',
        body: JSON.stringify(form),
      });

      const userEmail = data.user?.email || form.email.trim().toLowerCase();
      const userName = data.user?.name || form.name.trim();
      const userRole = data.user?.role || form.role || 'Student';

      if (typeof window !== 'undefined') {
        window.localStorage.setItem(`is_first_login_${userEmail}`, 'true');
        window.localStorage.setItem('authEmail', userEmail);
        window.localStorage.setItem('authName', userName);
        window.localStorage.setItem('authRole', userRole);
        window.localStorage.setItem('authTier', data.user?.tier || 'Basic');
      }

      setMessage(data.message || 'Account created successfully! Redirecting...');
      setForm({ name: '', email: '', password: '', role: 'Student' });
      window.location.href = '/dashboard.html';
    } catch (err) {
      setError(err.message || 'Unable to create your account right now.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <TopNav active="login" />

      <section className="auth-layout animated-card auth-layout--reverse">
        <div className="auth-layout__panel auth-layout__panel--promo">
          <p className="eyebrow">Create account</p>
          <h1>Join the learning studio built for focused progress.</h1>
          <p className="hero-copy">Create your account to organize a syllabus, analyze videos, and keep a clean record of learning momentum.</p>
          <HeroArtwork variant="auth" />
          <div className="auth-points">
            <div className="auth-point">
              <strong>One profile</strong>
              <span>Keep your identity synced across every page.</span>
            </div>
            <div className="auth-point">
              <strong>Meaningful progress</strong>
              <span>Track coverage and results from the first session.</span>
            </div>
          </div>
        </div>

        <div className="auth-layout__panel auth-layout__panel--form card auth-card">
          <div className="auth-toggle-tabs">
            <a href="/login.html" className="auth-toggle-tab">Sign In</a>
            <a href="/signup.html" className="auth-toggle-tab active">Sign Up</a>
          </div>
          <p className="eyebrow">Start here</p>
          <h2>Create your account</h2>
          <p className="auth-lead">Set up your learning profile in a few quick steps.</p>
          
          <GoogleAuthButton
            buttonText="Continue with Google"
            onSuccess={(user) => {
              if (typeof window !== 'undefined') {
                window.localStorage.setItem(`is_first_login_${user.email}`, 'true');
              }
              setMessage('Google authentication successful!');
              window.location.href = '/index.html';
            }}
            onError={(err) => setError(err)}
          />

          <div className="auth-divider">
            <span>OR EMAIL SIGN UP</span>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label>Full name</label>
            <input name="name" value={form.name} onChange={handleChange} placeholder="Ava Chen" required />
            <label>Email</label>
            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="ava@example.com" required />
            <label>Password</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Create a strong password" required />
            <label>Role</label>
            <select name="role" value={form.role} onChange={handleChange}>
              <option value="Student">Student</option>
              <option value="Teacher">Teacher</option>
              <option value="Parent">Parent</option>
            </select>
            <button type="submit" className="form-button" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>
          <p className="helper-text">Your account details will be saved in the local database file inside the project folder.</p>
          {message ? <p className="status-success">{message}</p> : null}
          {error ? <p className="status-error">{error}</p> : null}
          <p className="auth-switch">
            Already have an account? <a href="/login.html">Login here</a>
          </p>
          <p className="auth-switch">
            <a href="/index.html">Back to landing page</a>
          </p>
        </div>
      </section>
    </div>
  );
}

export default SignupPage;
