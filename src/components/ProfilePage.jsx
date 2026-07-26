import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import BrandMark from './BrandMark';
import ThemeToggle from './ThemeToggle';
import HeroArtwork from './HeroArtwork';

function ProfilePage() {
  const [profile, setProfile] = useState({ name: '', email: '', role: 'Student' });
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [needsLogin, setNeedsLogin] = useState(false);

  useEffect(() => {
    const email = window.localStorage.getItem('authEmail');
    if (!email) {
      setNeedsLogin(true);
      setIsLoading(false);
      return;
    }

    const loadProfile = async () => {
      try {
        const data = await apiRequest(`/api/profile?email=${encodeURIComponent(email)}`);
        setProfile(data.user);
      } catch (err) {
        setError(err.message || 'Unable to load profile.');
      } finally {
        setIsLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus('');
    setError('');
    setIsSaving(true);

    try {
      const updateBody = {
        email: profile.email,
        name: profile.name,
        role: profile.role,
      };

      if (password.trim()) {
        updateBody.password = password;
      }

      const data = await apiRequest('/api/profile', {
        method: 'PUT',
        body: JSON.stringify(updateBody),
      });

      setProfile(data.user);
      localStorage.setItem('authName', data.user.name);
      setPassword('');
      setStatus('Profile updated successfully.');
    } catch (err) {
      setError(err.message || 'Unable to save profile right now.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('authEmail');
    localStorage.removeItem('authName');
    localStorage.removeItem('authRole');
    window.location.href = '/login.html';
  };

  if (isLoading) {
    return (
      <div className="auth-shell">
        <div className="card auth-card animated-card">
          <p>Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (needsLogin) {
    return (
      <div className="auth-shell">
        <div className="card auth-card animated-card">
          <p className="eyebrow">Profile unavailable</p>
          <h2>Sign in first</h2>
          <p className="hero-copy">Please log in so we can fetch your profile from the secure backend store.</p>
          <div className="hero-actions">
            <a className="button-link" href="/login.html">Login</a>
            <a className="button-link secondary" href="/index.html">Back to landing</a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="landing-shell">
      {/* Top Navbar */}
      <header className="dashboard-navbar animated-card" style={{ width: '100%' }}>
        <div className="navbar-logo">
          <BrandMark href="/index.html" compact />
        </div>
        <nav className="navbar-links" aria-label="Primary">
          <a className="navbar-link" href="/index.html">Home</a>
          <a className="navbar-link" href="/dashboard.html">Dashboard</a>
          <a className="navbar-link active" href="/profile.html">Profile</a>
          <a className="navbar-link" href="#" onClick={handleLogout}>Logout</a>
        </nav>
        <div className="navbar-theme">
          <ThemeToggle />
        </div>
      </header>

      <div className="hero hero-compact animated-card">
        <div>
          <BrandMark href="/index.html" />
          <p className="eyebrow">Your profile</p>
          <h1>Keep your learning identity up to date.</h1>
          <p className="hero-copy">Update your name, role, and password. Your profile is securely stored in the project backend.</p>
        </div>
        <div className="hero-card hero-card-highlight">
          <HeroArtwork variant="profile" />
          <h3>Connect with your dashboard</h3>
          <p>Your profile is tied to your dashboard experience and persists between sessions.</p>
          <p className="helper-text">If you want to use a different email, sign up again or log in with another account.</p>
        </div>
      </div>

      <div className="card auth-card animated-card">
        <div className="auth-card-header">
          <p className="eyebrow">Account settings</p>
          <h2>Update your profile</h2>
        </div>
        <form onSubmit={handleSubmit}>
          <label>Name</label>
          <input name="name" value={profile.name} onChange={handleChange} required />
          <label>Email</label>
          <input name="email" type="email" value={profile.email} readOnly />
          <label>Role</label>
          <select name="role" value={profile.role} onChange={handleChange}>
            <option value="Student">Student</option>
            <option value="Teacher">Teacher</option>
            <option value="Parent">Parent</option>
          </select>
          <label>New password</label>
          <input name="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Leave blank to keep current password" />
          <button type="submit" className="form-button" style={{ marginTop: 12, width: '100%' }} disabled={isSaving}>
            {isSaving ? 'Saving profile...' : 'Save profile'}
          </button>
        </form>
        {status ? <p style={{ marginTop: 10, color: '#1f7a5f' }}>{status}</p> : null}
        {error ? <p style={{ marginTop: 10, color: '#b91c1c' }}>{error}</p> : null}
      </div>
    </div>
  );
}

export default ProfilePage;
