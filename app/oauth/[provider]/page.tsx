'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { Check, ShieldCheck, ArrowRight, ArrowLeft, User, Plus, Trash2 } from 'lucide-react';

interface DeviceAccount {
  name: string;
  email: string;
  avatarBg: string;
  avatarText: string;
  status?: string;
}

const DEFAULT_ACCOUNTS: DeviceAccount[] = [
  {
    name: 'Shashank Singh',
    email: 'shashank.singh@gmail.com',
    avatarBg: '#1a73e8',
    avatarText: 'S',
    status: 'Signed in',
  },
  {
    name: 'Nainsy Official',
    email: 'nainsyofficial35@gmail.com',
    avatarBg: '#0f9d58',
    avatarText: 'N',
    status: 'Signed in',
  },
];

export default function OAuthPopupPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const provider = (params.provider as string)?.toLowerCase();
  const redirect = searchParams.get('redirect') || '/dashboard';

  // Google State
  const [accounts, setAccounts] = useState<DeviceAccount[]>([]);
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [customEmail, setCustomEmail] = useState<string>('');
  const [customName, setCustomName] = useState<string>('');
  const [googleError, setGoogleError] = useState<string | null>(null);

  // GitHub State
  const [githubUser, setGithubUser] = useState<string>('');
  const [githubError, setGithubError] = useState<string | null>(null);

  useEffect(() => {
    // Check if client has a real Google Client ID configured
    const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (provider === 'google' && googleClientId && !googleClientId.includes('your_') && !googleClientId.includes('sample')) {
      const redirectUri = encodeURIComponent(`${window.location.origin}/oauth/callback`);
      window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${googleClientId}&redirect_uri=${redirectUri}&response_type=token&scope=openid%20email%20profile&prompt=select_account`;
      return;
    }

    // Check if client has a real GitHub Client ID configured
    const githubClientId = process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID;
    if (provider === 'github' && githubClientId && !githubClientId.includes('your_') && !githubClientId.includes('sample')) {
      const redirectUri = encodeURIComponent(`${window.location.origin}/oauth/callback`);
      window.location.href = `https://github.com/login/oauth/authorize?client_id=${githubClientId}&redirect_uri=${redirectUri}&scope=user:email`;
      return;
    }

    // Load device accounts
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('gather_device_gmail_list');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setAccounts(parsed);
          } else {
            setAccounts(DEFAULT_ACCOUNTS);
          }
        } else {
          setAccounts(DEFAULT_ACCOUNTS);
          localStorage.setItem('gather_device_gmail_list', JSON.stringify(DEFAULT_ACCOUNTS));
        }
      } catch {
        setAccounts(DEFAULT_ACCOUNTS);
      }

      const savedGithub = localStorage.getItem('gather_device_github');
      if (savedGithub) {
        setGithubUser(savedGithub);
      }
    }
  }, [provider]);

  const completeAuth = (email: string, name: string) => {
    if (provider === 'google') {
      localStorage.setItem('gather_device_gmail', email);
    } else if (provider === 'github') {
      localStorage.setItem('gather_device_github', name);
    }

    if (window.opener) {
      window.opener.postMessage(
        {
          type: 'GATHER_OAUTH_SUCCESS',
          provider,
          email,
          name,
          redirect,
        },
        window.location.origin
      );
      window.close();
    } else {
      window.location.href = redirect;
    }
  };

  const handleAddNewAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setGoogleError(null);
    const email = customEmail.trim();
    if (!email || !email.includes('@')) {
      setGoogleError('Enter a valid Gmail address');
      return;
    }

    const name = customName.trim() || email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    const colors = ['#1a73e8', '#0f9d58', '#e37400', '#a142f4', '#d93025'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];

    const newAcc: DeviceAccount = {
      name,
      email,
      avatarBg: randomColor,
      avatarText: name.charAt(0).toUpperCase() || 'U',
      status: 'Signed in',
    };

    const updated = [newAcc, ...accounts.filter((a) => a.email.toLowerCase() !== email.toLowerCase())];
    setAccounts(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('gather_device_gmail_list', JSON.stringify(updated));
    }

    completeAuth(newAcc.email, newAcc.name);
  };

  const handleGitHubSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGithubError(null);
    const user = githubUser.trim();
    if (!user) {
      setGithubError('Please enter your GitHub username or email');
      return;
    }
    const finalEmail = user.includes('@') ? user : `${user}@github.com`;
    completeAuth(finalEmail, user.split('@')[0]);
  };

  // ==========================================
  // GOOGLE IDENTITY VIEW - ACCOUNT CHOOSER PALETTE
  // ==========================================
  if (provider === 'google') {
    return (
      <div style={{
        minHeight: '100vh',
        backgroundColor: '#ffffff',
        fontFamily: "'Roboto', 'Segoe UI', Arial, sans-serif",
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '36px 32px 24px',
        color: '#202124',
        boxSizing: 'border-box'
      }}>
        <div style={{ maxWidth: '420px', margin: '0 auto', width: '100%' }}>
          
          {/* Official Google 4-Color Logo */}
          <div style={{ textAlign: 'center', marginBottom: '18px' }}>
            <svg width="44" height="44" viewBox="0 0 24 24" style={{ display: 'inline-block' }}>
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
            <h1 style={{ fontSize: '24px', fontWeight: 400, margin: '12px 0 6px', color: '#202124', letterSpacing: '-0.02em' }}>
              Choose an account
            </h1>
            <p style={{ fontSize: '15px', color: '#5f6368', margin: 0 }}>
              to continue to <span style={{ fontWeight: 600, color: '#202124' }}>Gather</span>
            </p>
          </div>

          {/* Account Chooser List */}
          <div style={{
            borderTop: '1px solid #dadce0',
            borderBottom: '1px solid #dadce0',
            margin: '20px 0',
          }}>
            {accounts.map((acc) => (
              <div
                key={acc.email}
                onClick={() => completeAuth(acc.email, acc.name)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '14px 12px',
                  cursor: 'pointer',
                  borderBottom: '1px solid #f1f3f4',
                  transition: 'background-color 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f8f9fa')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    backgroundColor: acc.avatarBg,
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 600,
                    fontSize: '16px',
                    flexShrink: 0,
                  }}
                >
                  {acc.avatarText}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '14px', fontWeight: 500, color: '#3c4043' }}>
                    {acc.name}
                  </div>
                  <div style={{ fontSize: '12px', color: '#5f6368' }}>
                    {acc.email}
                  </div>
                </div>

                <div style={{
                  fontSize: '11px',
                  color: '#137333',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#137333' }} />
                  Signed in
                </div>
              </div>
            ))}

            {/* Use Another Account Option */}
            {!showAddForm ? (
              <div
                onClick={() => setShowAddForm(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '14px 12px',
                  cursor: 'pointer',
                  transition: 'background-color 0.15s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f8f9fa')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '50%',
                    border: '1px solid #dadce0',
                    color: '#5f6368',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <User size={18} />
                </div>
                <div style={{ fontSize: '14px', fontWeight: 500, color: '#1a73e8' }}>
                  Use another account
                </div>
              </div>
            ) : (
              /* Inline Form for Adding Another Gmail */
              <div style={{ padding: '16px 12px', backgroundColor: '#f8f9fa' }}>
                <div style={{ fontSize: '12px', fontWeight: 600, color: '#5f6368', marginBottom: '8px' }}>
                  SIGN IN WITH ANOTHER GMAIL
                </div>
                <form onSubmit={handleAddNewAccount} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <input
                    type="email"
                    placeholder="Enter your Gmail address"
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '4px',
                      border: '1px solid #dadce0',
                      fontSize: '14px',
                      outline: 'none',
                    }}
                    autoFocus
                    required
                  />
                  <input
                    type="text"
                    placeholder="Display Name (optional)"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    style={{
                      padding: '10px 12px',
                      borderRadius: '4px',
                      border: '1px solid #dadce0',
                      fontSize: '14px',
                      outline: 'none',
                    }}
                  />
                  {googleError && (
                    <div style={{ fontSize: '12px', color: '#d93025' }}>{googleError}</div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: '13px',
                        color: '#5f6368',
                        cursor: 'pointer',
                        padding: '6px 12px',
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      style={{
                        backgroundColor: '#1a73e8',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '4px',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        padding: '8px 16px',
                      }}
                    >
                      Continue
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          {/* Privacy Disclaimer */}
          <p style={{ fontSize: '12px', color: '#5f6368', lineHeight: 1.5, margin: '0 0 16px' }}>
            To continue, Google will share your name, email address, language preference, and profile picture with Gather.
            Review Gather&apos;s <a href="/terms" style={{ color: '#1a73e8', textDecoration: 'none' }}>Terms of Service</a> and <a href="/privacy" style={{ color: '#1a73e8', textDecoration: 'none' }}>Privacy Policy</a>.
          </p>
        </div>

        {/* Google Footer */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '12px',
          color: '#5f6368',
          borderTop: '1px solid #f1f3f4',
          paddingTop: '14px',
          maxWidth: '420px',
          margin: '0 auto',
          width: '100%'
        }}>
          <div>English (United States)</div>
          <div style={{ display: 'flex', gap: '16px' }}>
            <span style={{ cursor: 'pointer' }}>Help</span>
            <span style={{ cursor: 'pointer' }}>Privacy</span>
            <span style={{ cursor: 'pointer' }}>Terms</span>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // GITHUB IDENTITY VIEW
  // ==========================================
  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#0d1117',
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif",
      color: '#c9d1d9',
      padding: '36px 20px',
      boxSizing: 'border-box'
    }}>
      <div style={{ maxWidth: '440px', margin: '0 auto' }}>
        
        {/* GitHub Header Connect Flow */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginBottom: '24px' }}>
          <div style={{
            width: '54px',
            height: '54px',
            borderRadius: '50%',
            backgroundColor: '#161b22',
            border: '1px solid #30363d',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#f0f6fc'
          }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
            </svg>
          </div>

          <div style={{ color: '#8b949e', fontSize: '20px' }}>⇄</div>

          <div style={{
            width: '54px',
            height: '54px',
            borderRadius: '50%',
            backgroundColor: '#151515',
            border: '2px solid #CCFF00',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            fontWeight: 900,
            fontSize: '18px'
          }}>
            G<span style={{ color: '#CCFF00' }}>.</span>
          </div>
        </div>

        {/* Card */}
        <div style={{
          backgroundColor: '#161b22',
          border: '1px solid #30363d',
          borderRadius: '8px',
          padding: '24px',
          marginBottom: '20px'
        }}>
          <h1 style={{ fontSize: '20px', fontWeight: 600, color: '#f0f6fc', margin: '0 0 8px', textAlign: 'center' }}>
            Authorize Gather
          </h1>
          <p style={{ fontSize: '14px', color: '#8b949e', textAlign: 'center', margin: '0 0 24px' }}>
            <strong>Gather</strong> by @gather-hq wants to access your GitHub identity.
          </p>

          <form onSubmit={handleGitHubSubmit}>
            <div style={{ marginBottom: '18px' }}>
              <label style={{ fontSize: '13px', fontWeight: 600, color: '#f0f6fc', display: 'block', marginBottom: '8px' }}>
                GitHub Username or Email
              </label>
              <input
                type="text"
                placeholder="e.g. octocat or user@domain.com"
                value={githubUser}
                onChange={(e) => {
                  setGithubUser(e.target.value);
                  if (githubError) setGithubError(null);
                }}
                autoFocus
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  backgroundColor: '#0d1117',
                  border: githubError ? '1px solid #f85149' : '1px solid #30363d',
                  borderRadius: '6px',
                  color: '#f0f6fc',
                  fontSize: '14px',
                  boxSizing: 'border-box',
                  outline: 'none',
                }}
              />
              {githubError && (
                <div style={{ fontSize: '12px', color: '#f85149', marginTop: '6px' }}>
                  {githubError}
                </div>
              )}
            </div>

            {/* Requested Scopes */}
            <div style={{ borderTop: '1px solid #21262d', paddingTop: '16px', marginBottom: '24px' }}>
              <div style={{ fontSize: '13px', fontWeight: 600, color: '#f0f6fc', marginBottom: '10px' }}>
                Permissions requested:
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '13px', color: '#8b949e', marginBottom: '8px' }}>
                <Check size={16} color="#238636" />
                <span>Verify your GitHub user identity</span>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '13px', color: '#8b949e' }}>
                <Check size={16} color="#238636" />
                <span>Access your public and verified email addresses</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => window.close()}
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  backgroundColor: '#21262d',
                  color: '#c9d1d9',
                  border: '1px solid #30363d',
                  borderRadius: '6px',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{
                  flex: 1,
                  padding: '10px 16px',
                  backgroundColor: '#238636',
                  color: '#ffffff',
                  border: '1px solid rgba(240, 246, 252, 0.1)',
                  borderRadius: '6px',
                  fontWeight: 600,
                  fontSize: '14px',
                  cursor: 'pointer'
                }}
              >
                Authorize Gather
              </button>
            </div>
          </form>
        </div>

        <p style={{ fontSize: '12px', color: '#8b949e', textAlign: 'center', margin: 0 }}>
          Authorizing will redirect to <strong>{typeof window !== 'undefined' ? window.location.origin : 'gather.build'}</strong>
        </p>
      </div>
    </div>
  );
}
