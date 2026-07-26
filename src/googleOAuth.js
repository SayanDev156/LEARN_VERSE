import { apiRequest } from './api';

export function parseJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
}

export async function processGoogleCredential(credentialToken) {
  const payload = parseJwt(credentialToken);
  if (!payload || !payload.email) {
    throw new Error('Invalid Google credential payload');
  }

  const email = payload.email.trim().toLowerCase();
  const name = payload.name || payload.given_name || email.split('@')[0] || 'Google Learner';

  const res = await apiRequest('/api/auth/google', {
    method: 'POST',
    body: JSON.stringify({
      email,
      name,
      google_id: payload.sub || '',
      picture: payload.picture || '',
    }),
  });

  const user = res.user || { name, email, role: 'Student', tier: 'Basic' };

  if (typeof window !== 'undefined') {
    window.localStorage.setItem('authEmail', user.email);
    window.localStorage.setItem('authName', user.name);
    window.localStorage.setItem('authRole', user.role || 'Student');
    window.localStorage.setItem('authTier', user.tier || 'Basic');
  }

  return user;
}

export async function checkAndProcessGoogleCallback() {
  if (typeof window === 'undefined') return false;

  const url = new URL(window.location.href);
  const hash = window.location.hash;
  let credential = url.searchParams.get('credential') || url.searchParams.get('id_token');

  if (!credential && hash) {
    const hashParams = new URLSearchParams(hash.replace(/^#/, ''));
    credential = hashParams.get('credential') || hashParams.get('id_token');
  }

  if (credential) {
    try {
      await processGoogleCredential(credential);
      window.location.href = '/index.html';
      return true;
    } catch (e) {
      console.error('Google Callback Error:', e);
    }
  }

  if (window.location.pathname.includes('/auth/google/callback')) {
    const authEmail = window.localStorage.getItem('authEmail');
    if (authEmail) {
      window.location.href = '/index.html';
      return true;
    }
  }

  return false;
}
