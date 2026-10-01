'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function OAuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    // If opened in a popup window, post message to parent window and close
    if (window.opener) {
      window.opener.postMessage(
        {
          type: 'GATHER_OAUTH_SUCCESS',
          url: window.location.href,
        },
        window.location.origin
      );
      window.close();
    } else {
      router.push('/dashboard');
    }
  }, [router]);

  return (
    <div style={{ padding: '60px 20px', textAlign: 'center', fontFamily: 'sans-serif' }}>
      <h2>Authenticating with Gather...</h2>
      <p style={{ color: '#666' }}>Please wait while we complete your sign-in.</p>
    </div>
  );
}
