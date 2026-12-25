'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowRight, Github, Lock, Mail, User, CheckCircle2, 
  Eye, EyeOff, AlertCircle 
} from 'lucide-react';
import { setSession } from '@/lib/auth';
import { authApi } from '@/lib/api';
import GoogleAccountPaletteModal from '@/components/auth/GoogleAccountPaletteModal';
import GitHubAccountPaletteModal, { GitHubProfile } from '@/components/auth/GitHubAccountPaletteModal';

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
    </svg>
  );
}

function SignupPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect');
  const requestedRole = searchParams.get('role');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isOAuthLoading, setIsOAuthLoading] = useState<'google' | 'github' | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);

  const [showGooglePalette, setShowGooglePalette] = useState(false);
  const [showGitHubPalette, setShowGitHubPalette] = useState(false);

  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      if (event.data?.type === 'GATHER_OAUTH_SUCCESS') {
        const { email: oauthEmail, name: oauthName, provider } = event.data;
        setLoading(true);
        setIsOAuthLoading(null);
        setErrorMsg(null);
        const role = requestedRole === 'ORGANIZER' ? 'ORGANIZER' : 'PARTICIPANT';

        try {
          await authApi.register({
            name: oauthName || oauthEmail?.split('@')[0] || 'Gather Member',
            email: oauthEmail || 'user@gather.build',
            password: 'SocialAuthSecurePass2026!',
            role: role as any,
          });
          setAuthSuccess(`Account created with ${provider === 'google' ? 'Google' : 'GitHub'} (${oauthEmail})`);
          setTimeout(() => {
            router.push(redirectUrl || '/onboarding');
          }, 600);
        } catch {
          setSession({
            name: oauthName || oauthEmail?.split('@')[0] || 'Gather Member',
            email: oauthEmail || 'user@gather.build',
            role: role as any,
          });
          router.push(redirectUrl || '/onboarding');
        } finally {
          setLoading(false);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [redirectUrl, requestedRole, router]);

  const handleGoogleAccountSelected = async (selectedEmail: string, selectedName: string) => {
    setShowGooglePalette(false);
    setLoading(true);
    setErrorMsg(null);
    const role = requestedRole === 'ORGANIZER' ? 'ORGANIZER' : 'PARTICIPANT';

    try {
      await authApi.register({
        name: selectedName || selectedEmail.split('@')[0],
        email: selectedEmail,
        password: 'GoogleSecurePass2026!',
        role: role as any,
      });
      setAuthSuccess(`Signed in with Google (${selectedEmail})`);
      setTimeout(() => {
        router.push(redirectUrl || '/onboarding');
      }, 500);
    } catch {
      setSession({
        name: selectedName || selectedEmail.split('@')[0],
        email: selectedEmail,
        role: role as any,
      });
      router.push(redirectUrl || '/onboarding');
    } finally {
      setLoading(false);
    }
  };

  const handleGitHubAuthorized = async (profile: GitHubProfile) => {
    setShowGitHubPalette(false);
    setLoading(true);
    setErrorMsg(null);
    const role = requestedRole === 'ORGANIZER' ? 'ORGANIZER' : 'PARTICIPANT';

    try {
      await authApi.register({
        name: profile.name || profile.username,
        email: profile.email || `${profile.username}@github.com`,
        password: 'GitHubSocialAuthSecure2026!',
        role: role as any,
      });
      setAuthSuccess(`Account created with GitHub (@${profile.username})`);
      setTimeout(() => {
        router.push(redirectUrl || '/onboarding');
      }, 500);
    } catch {
      setSession({
        name: profile.name || profile.username,
        email: profile.email || `${profile.username}@github.com`,
        role: role as any,
      });
      router.push(redirectUrl || '/onboarding');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialAuth = (provider: 'google' | 'github') => {
    setErrorMsg(null);
    if (provider === 'google') {
      const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
      if (googleClientId && !googleClientId.includes('your_') && !googleClientId.includes('sample')) {
        const width = 500;
        const height = 650;
        const left = window.screenX + (window.outerWidth - width) / 2;
        const top = window.screenY + (window.outerHeight - height) / 2;
        window.open(
          '/oauth/google',
          'google-oauth-popup',
          `width=${width},height=${height},left=${left},top=${top},status=0,toolbar=0,menubar=0`
        );
        return;
      }
      setShowGooglePalette(true);
      return;
    }
    if (provider === 'github') {
      const githubClientId = process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID;
      if (githubClientId && !githubClientId.includes('your_') && !githubClientId.includes('sample')) {
        const width = 500;
        const height = 650;
        const left = window.screenX + (window.outerWidth - width) / 2;
        const top = window.screenY + (window.outerHeight - height) / 2;
        window.open(
          '/oauth/github',
          'github-oauth-popup',
          `width=${width},height=${height},left=${left},top=${top},status=0,toolbar=0,menubar=0`
        );
        return;
      }
      setShowGitHubPalette(true);
      return;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      setErrorMsg('Please complete all fields to sign up.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }

    setErrorMsg(null);
    setLoading(true);

    const role = requestedRole === 'ORGANIZER' ? 'ORGANIZER' : 'PARTICIPANT';

    try {
      const res = await authApi.register({
        name: name.trim(),
        email: email.trim(),
        password: password.trim(),
        role: role as any,
      });

      if (!res.success) {
        setErrorMsg(res.message || 'Failed to create account.');
        return;
      }

      setAuthSuccess('Account created successfully!');
      setTimeout(() => {
        if (redirectUrl) {
          router.push(redirectUrl);
        } else {
          router.push('/onboarding');
        }
      }, 500);
    } catch {
      setSession({
        name: name.trim(),
        email: email.trim(),
        role: role as any,
      });
      router.push(redirectUrl || '/onboarding');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '64px 20px 100px', backgroundColor: 'transparent', minHeight: '88vh', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
      {/* Animated Ambient Backdrops */}
      <div className="section-ambient-backdrop">
        <div className="ambient-glow-orb ambient-glow-orb-lime" style={{ top: '15%', left: '15%', opacity: 0.65 }} />
        <div className="ambient-glow-orb ambient-glow-orb-purple" style={{ bottom: '15%', right: '15%', opacity: 0.7 }} />
      </div>

      <div style={{ width: '100%', maxWidth: '440px', position: 'relative', zIndex: 1 }}>
        
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <Link href="/" style={{ textDecoration: 'none', display: 'inline-block' }}>
            <span style={{ fontSize: '2.1rem', fontWeight: 900, letterSpacing: '-0.04em', color: 'var(--text-primary)' }}>
              gather<span className="gather-dot" />
            </span>
          </Link>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: '12px', marginBottom: '6px', letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
            Create an account
          </h1>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', margin: 0 }}>
            Join developers building hackathons and events.
          </p>
        </div>

        {/* Redirect Notice Banner */}
        {redirectUrl && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 16px',
            backgroundColor: '#FEF3C7',
            border: '1px solid #FCD34D',
            borderRadius: 'var(--radius-md)',
            marginBottom: '20px',
            color: '#92400E',
            fontSize: '0.86rem',
            fontWeight: 600
          }}>
            <Lock size={16} style={{ flexShrink: 0 }} />
            <span>Create an account to complete your event registration.</span>
          </div>
        )}

        {/* Success Alert */}
        {authSuccess && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 16px',
            backgroundColor: 'var(--success-light)',
            color: 'var(--success)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid #C8E6C9',
            fontWeight: 700,
            fontSize: '0.9rem',
            marginBottom: '20px'
          }}>
            <CheckCircle2 size={18} />
            <span>{authSuccess} Redirecting...</span>
          </div>
        )}

        {/* Error Alert */}
        {errorMsg && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 16px',
            backgroundColor: '#FEE2E2',
            color: '#991B1B',
            borderRadius: 'var(--radius-md)',
            border: '1px solid #FCA5A5',
            fontWeight: 600,
            fontSize: '0.88rem',
            marginBottom: '20px'
          }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Main Card */}
        <div className="gather-card" style={{ padding: 'clamp(24px, 5vw, 36px)', backgroundColor: 'var(--card-bg)', borderRadius: '16px', boxShadow: 'var(--shadow-subtle)', border: '1px solid var(--border)' }}>
          
          {/* Primary Social Sign-Up Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '22px' }}>
            <button
              type="button"
              disabled={loading || isOAuthLoading !== null}
              onClick={() => handleSocialAuth('google')}
              className="btn btn-secondary"
              style={{
                width: '100%',
                justifyContent: 'center',
                gap: '10px',
                fontWeight: 600,
                fontSize: '0.92rem',
                padding: '12px 20px',
                backgroundColor: 'transparent',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-primary)',
                transition: 'all 0.15s ease',
              }}
            >
              <GoogleIcon />
              <span>{isOAuthLoading === 'google' ? 'Connecting to Google...' : 'Continue with Google'}</span>
            </button>

            <button
              type="button"
              disabled={loading || isOAuthLoading !== null}
              onClick={() => handleSocialAuth('github')}
              className="btn btn-secondary"
              style={{
                width: '100%',
                justifyContent: 'center',
                gap: '10px',
                fontWeight: 600,
                fontSize: '0.92rem',
                padding: '12px 20px',
                backgroundColor: 'transparent',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-primary)',
                transition: 'all 0.15s ease',
              }}
            >
              <Github size={18} />
              <span>{isOAuthLoading === 'github' ? 'Connecting to GitHub...' : 'Continue with GitHub'}</span>
            </button>
          </div>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', margin: '20px 0 22px' }}>
            <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border)' }} />
            <span style={{ padding: '0 12px', fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              or sign up with email
            </span>
            <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border)' }} />
          </div>

          {/* Email & Password Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label className="form-label" style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px', display: 'block' }}>Full Name</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Shashank Singh"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <User size={17} style={{ position: 'absolute', right: '14px', top: '13px', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div>
              <label className="form-label" style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px', display: 'block' }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  className="form-input"
                  placeholder="name@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Mail size={17} style={{ position: 'absolute', right: '14px', top: '13px', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div>
              <label className="form-label" style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px', display: 'block' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '11px',
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: '2px'
                  }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: '2px 0 0', lineHeight: 1.45 }}>
              By creating an account, you agree to our{' '}
              <Link href="/terms" style={{ color: 'var(--text-secondary)', textDecoration: 'underline' }}>Terms of Service</Link> and{' '}
              <Link href="/privacy" style={{ color: 'var(--text-secondary)', textDecoration: 'underline' }}>Privacy Policy</Link>.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', justifyContent: 'center', fontWeight: 700, marginTop: '6px' }}
            >
              {loading ? 'Creating Account...' : 'Create Gather Account'}
              <ArrowRight size={16} />
            </button>
          </form>

          {/* Footer Signin Link */}
          <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Already have an account?{' '}
            <Link
              href={redirectUrl ? `/login?redirect=${encodeURIComponent(redirectUrl)}` : '/login'}
              style={{ fontWeight: 700, color: 'var(--text-primary)', textDecoration: 'underline' }}
            >
              Sign in
            </Link>
          </div>
        </div>

        {/* Google Account Chooser Palette Modal */}
        <GoogleAccountPaletteModal
          isOpen={showGooglePalette}
          onClose={() => setShowGooglePalette(false)}
          onSelectAccount={handleGoogleAccountSelected}
        />

        {/* GitHub Authorization Palette Modal */}
        <GitHubAccountPaletteModal
          isOpen={showGitHubPalette}
          onClose={() => setShowGitHubPalette(false)}
          onAuthorize={handleGitHubAuthorized}
        />

      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div style={{ padding: '80px 0', textAlign: 'center', color: 'var(--text-muted)' }}>Loading signup...</div>}>
      <SignupPageContent />
    </Suspense>
  );
}
