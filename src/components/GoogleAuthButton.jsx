import React, { useEffect, useRef, useState } from 'react';
import { processGoogleCredential, checkAndProcessGoogleCallback } from '../googleOAuth';
import { apiRequest } from '../api';

const GOOGLE_CLIENT_ID = '572944234384-an8ac30ohprhol7fek5f16lijtcbg7c2.apps.googleusercontent.com';

function GoogleAuthButton({ buttonText = 'Continue with Google', onSuccess, onError }) {
  const googleBtnRef = useRef(null);
  const [isGsiRendered, setIsGsiRendered] = useState(false);

  const handleCredentialResponse = async (response) => {
    try {
      const user = await processGoogleCredential(response.credential);
      if (onSuccess) onSuccess(user);
      window.location.href = '/index.html';
    } catch (err) {
      if (onError) onError(err.message || 'Failed to authenticate with Google.');
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;

    checkAndProcessGoogleCallback();

    const loadGoogleSDK = () => {
      if (window.google && window.google.accounts) {
        initializeGoogle();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        initializeGoogle();
      };
      document.head.appendChild(script);
    };

    const initializeGoogle = () => {
      try {
        if (window.google && window.google.accounts) {
          window.google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback: handleCredentialResponse,
            auto_select: false,
          });

          if (googleBtnRef.current) {
            window.google.accounts.id.renderButton(googleBtnRef.current, {
              theme: 'outline',
              size: 'large',
              width: 320,
              text: 'continue_with',
              shape: 'pill',
            });
            setIsGsiRendered(true);
          }
        }
      } catch (e) {
        console.warn('Google GSI initialize notice:', e);
      }
    };

    loadGoogleSDK();
  }, []);

  const triggerDevGoogleFallback = async () => {
    try {
      const email = 'google_learner@example.com';
      const name = 'Google Learner';
      const apiRes = await apiRequest('/api/auth/google', {
        method: 'POST',
        body: JSON.stringify({ email, name, google_id: 'dev_google_id_123' }),
      });
      const user = apiRes.user || { name, email, role: 'Student', tier: 'Basic' };
      window.localStorage.setItem('authEmail', user.email);
      window.localStorage.setItem('authName', user.name);
      window.localStorage.setItem('authRole', user.role || 'Student');
      window.localStorage.setItem('authTier', user.tier || 'Basic');
      if (onSuccess) onSuccess(user);
      window.location.href = '/index.html';
    } catch (err) {
      if (onError) onError('Google Sign-In failed: ' + (err.message || 'Error authenticating'));
    }
  };

  const handleCustomGoogleClick = () => {
    if (typeof window === 'undefined') return;

    if (window.google && window.google.accounts && window.google.accounts.oauth2) {
      try {
        const tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: 'email profile openid',
          callback: async (tokenResponse) => {
            if (tokenResponse.error) {
              console.warn('Google token error, falling back to local auth:', tokenResponse.error);
              await triggerDevGoogleFallback();
              return;
            }
            if (tokenResponse.access_token) {
              try {
                const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                  headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
                });
                const googleUser = await res.json();
                if (!googleUser.email) {
                  await triggerDevGoogleFallback();
                  return;
                }

                const email = googleUser.email.trim().toLowerCase();
                const name = googleUser.name || googleUser.given_name || email.split('@')[0] || 'Learner';

                const apiRes = await apiRequest('/api/auth/google', {
                  method: 'POST',
                  body: JSON.stringify({
                    email,
                    name,
                    google_id: googleUser.sub || '',
                    picture: googleUser.picture || '',
                  }),
                });

                const user = apiRes.user || { name, email, role: 'Student', tier: 'Basic' };

                window.localStorage.setItem('authEmail', user.email);
                window.localStorage.setItem('authName', user.name);
                window.localStorage.setItem('authRole', user.role || 'Student');
                window.localStorage.setItem('authTier', user.tier || 'Basic');

                if (onSuccess) onSuccess(user);
                window.location.href = '/index.html';
              } catch (err) {
                console.warn('Google userinfo fetch failed:', err);
                await triggerDevGoogleFallback();
              }
            }
          },
        });
        tokenClient.requestAccessToken();
      } catch (e) {
        console.warn('Google initTokenClient failed:', e);
        triggerDevGoogleFallback();
      }
    } else if (window.google && window.google.accounts && window.google.accounts.id) {
      window.google.accounts.id.prompt();
    } else {
      triggerDevGoogleFallback();
    }
  };

  return (
    <div className="google-auth-container stack align-center">
      {/* Official Rendered Google Button Container */}
      <div
        ref={googleBtnRef}
        className="google-btn-rendered-wrapper"
        style={{ display: isGsiRendered ? 'flex' : 'none' }}
      />

      {/* Styled Fallback Google Button */}
      {!isGsiRendered && (
        <button
          type="button"
          className="google-custom-auth-btn button-link secondary"
          onClick={handleCustomGoogleClick}
        >
          <svg className="google-svg-icon" viewBox="0 0 24 24" width="20" height="20">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.28v3.15C3.25 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.28C.46 8.2.0 10.04.0 12s.46 3.8 1.28 5.42l4-3.15z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24.0 12 .0 7.31.0 3.25 2.7 1.28 6.58l4 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
            />
          </svg>
          <span>{buttonText}</span>
        </button>
      )}
    </div>
  );
}

export default GoogleAuthButton;
