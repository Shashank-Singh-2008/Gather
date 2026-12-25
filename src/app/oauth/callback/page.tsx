'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function OAuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        let email = '';
        let name = '';
        let provider = 'google';

        // Check hash parameters (implicit grant: #access_token=...)
        const hash = window.location.hash.startsWith('#')
          ? window.location.hash.substring(1)
          : window.location.hash;
        const hashParams = new URLSearchParams(hash);
        const accessToken = hashParams.get('access_token');

        if (accessToken) {
          try {
            const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
              headers: { Authorization: `Bearer ${accessToken}` },
            });
            if (res.ok) {
              const userInfo = await res.json();
              email = userInfo.email || '';
              name = userInfo.name || email.split('@')[0] || 'Google User';
            }
          } catch (e) {
            console.error('Error fetching Google userinfo:', e);
          }
        }

        // Check query parameters (Authorization Code from GitHub: ?code=...)
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');

        if (code) {
          provider = 'github';
          try {
            const res = await fetch('/api/auth/github', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ code }),
            });
            if (res.ok) {
              const data = await res.json();
              if (data.success) {
                email = data.email || '';
                name = data.name || data.username || 'GitHub User';
              }
            }
          } catch (e) {
            console.error('Error exchanging GitHub code:', e);
          }
        }

        // If opened in a popup window, post message to parent window and close
        if (window.opener) {
          window.opener.postMessage(
            {
              type: 'GATHER_OAUTH_SUCCESS',
              provider,
              email,
              name,
              url: window.location.href,
            },
            window.location.origin
          );
          setTimeout(() => {
            window.close();
          }, 400);
        } else {
          router.push('/dashboard');
        }
      } catch (err) {
        console.error('Callback error:', err);
        router.push('/dashboard');
      }
    };

    handleAuthCallback();
  }, [router]);

  return (
    <div style={{ padding: '60px 20px', textAlign: 'center', fontFamily: 'sans-serif' }}>
      <h2>Authenticating with Gather...</h2>
      <p style={{ color: '#666' }}>Please wait while we complete your sign-in.</p>
    </div>
  );
}
