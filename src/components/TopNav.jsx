import React, { useEffect, useState } from 'react';
import ThemeToggle from './ThemeToggle';

function TopNav({ active = 'home' }) {
  const [userName, setUserName] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const email = window.localStorage.getItem('authEmail');
      const name = window.localStorage.getItem('authName');
      setIsLoggedIn(!!email);
      setUserName(name || '');
    }
  }, []);

  const handleLogout = (e) => {
    e.preventDefault();
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('authEmail');
      window.localStorage.removeItem('authName');
      window.localStorage.removeItem('authRole');
      window.location.href = '/login.html';
    }
  };

  const initial = userName ? userName.trim().charAt(0).toUpperCase() : '?';

  return (
    <header className="site-nav animated-card">
      {/* 1st Part: Top Left Logo */}
      <div className="top-left navbar-logo">
        <a href="/index.html" className="edu-logo-wrapper">
          <span className="edu-logo-icon">🎓</span>
          <span className="edu-logo-text">LearnVerse</span>
        </a>
      </div>

      {/* 2nd Part: Middle Links */}
      <nav className="site-nav__links middle-links" aria-label="Primary">
        <a className={`site-nav__link${active === 'home' ? ' active' : ''}`} href="/index.html">Home</a>
        <a className={`site-nav__link${active === 'analyze' ? ' active' : ''}`} href="/dashboard.html">Dashboard</a>
        <a className="site-nav__link" href="/index.html#about">About Us</a>
        <a className="site-nav__link" href="/index.html#contact">Contact</a>
        <a className={`site-nav__link${active === 'premium' ? ' active' : ''}`} href="/premium.html">Premium</a>
      </nav>

      {/* 3rd Part: Top Right Actions */}
      <div className="top-right navbar-actions">
        {isLoggedIn ? (
          <div className="profile-container">
            <a href="/profile.html" className="profile-sphere" title={`Logged in as ${userName}`}>
              {initial}
            </a>
            <a href="#" className="logout-nav-btn" onClick={handleLogout} title="Log Out">
              🚪
            </a>
          </div>
        ) : (
          <a href="/login.html" className="login-nav-btn">
            Sign In
          </a>
        )}
        <ThemeToggle />
      </div>
    </header>
  );
}

export default TopNav;