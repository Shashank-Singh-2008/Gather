'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, ArrowRight, Mail, Lock, KeyRound, 
  CheckCircle2, AlertCircle, RefreshCw, ShieldCheck, Eye, EyeOff 
} from 'lucide-react';
import { authApi } from '@/lib/api';

export default function ForgotPasswordPage() {
  const router = useRouter();

  // Wizard Step: 1 = Email, 2 = OTP, 3 = New Password, 4 = Success
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Form Fields
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // UI State
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [devOtp, setDevOtp] = useState<string | null>(null);

  // Countdown timer for OTP resend (60 seconds)
  const [resendCountdown, setResendCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (step === 2 && resendCountdown > 0) {
      timer = setInterval(() => {
        setResendCountdown((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [step, resendCountdown]);

  // Step 1: Request OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setErrorMsg('Please enter your email address.');
      return;
    }
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await authApi.forgotPassword(email.trim());
      if (!res.success) {
        setErrorMsg(res.message || 'Failed to dispatch verification code.');
      } else {
        const dOtp = (res.data as any)?.devOtp;
        if (dOtp) setDevOtp(dOtp);
        setSuccessMsg(res.data?.message || res.message || 'Verification code dispatched.');
        setStep(2);
        setResendCountdown(60);
        setCanResend(false);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to dispatch verification code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.trim().length !== 6) {
      setErrorMsg('Please enter the complete 6-digit verification code.');
      return;
    }

    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await authApi.verifyOtp(email.trim(), otp.trim());
      if (!res.success) {
        setErrorMsg(res.message || 'Invalid or expired verification code.');
      } else {
        setSuccessMsg('Verification confirmed! Enter your new password below.');
        setStep(3);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid or expired verification code.');
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (!canResend) return;
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await authApi.forgotPassword(email.trim());
      if (!res.success) {
        setErrorMsg(res.message || 'Failed to resend code.');
      } else {
        const dOtp = (res.data as any)?.devOtp;
        if (dOtp) setDevOtp(dOtp);
        setSuccessMsg('A new 6-digit code has been dispatched.');
        setResendCountdown(60);
        setCanResend(false);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to resend code.');
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (newPassword.length < 8) {
      setErrorMsg('New password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please ensure both fields are identical.');
      return;
    }

    setLoading(true);

    try {
      const res = await authApi.resetPassword({
        email: email.trim(),
        otp: otp.trim(),
        newPassword,
      });

      if (!res.success) {
        setErrorMsg(res.message || 'Failed to reset password.');
      } else {
        setStep(4);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '64px 20px 100px', backgroundColor: 'var(--bg-primary)', minHeight: '88vh', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div style={{ width: '100%', maxWidth: '440px' }}>
        
        {/* Back Link */}
        <div style={{ marginBottom: '20px' }}>
          <Link
            href="/login"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.86rem',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              textDecoration: 'none',
            }}
          >
            <ArrowLeft size={15} /> Back to Sign In
          </Link>
        </div>

        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '26px' }}>
          <Link href="/" style={{ textDecoration: 'none', display: 'inline-block' }}>
            <span style={{ fontSize: '2.1rem', fontWeight: 900, letterSpacing: '-0.04em', color: 'var(--text-primary)' }}>
              gather<span className="gather-dot" />
            </span>
          </Link>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800, marginTop: '12px', marginBottom: '6px', letterSpacing: '-0.02em', color: 'var(--text-primary)' }}>
            Reset Password
          </h1>
          <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', margin: 0 }}>
            {step === 1 && 'Enter your email to receive a secure 6-digit code.'}
            {step === 2 && `Enter the 6-digit code sent to ${email}`}
            {step === 3 && 'Choose a strong, secure new password.'}
            {step === 4 && 'Your password has been updated!'}
          </p>
        </div>

        {/* Main Card */}
        <div className="gather-card" style={{ padding: 'clamp(24px, 5vw, 36px)', backgroundColor: 'var(--card-bg)', borderRadius: '16px', boxShadow: 'var(--shadow-subtle)', border: '1px solid var(--border)' }}>
          
          {/* Progress Indicator */}
          {step < 4 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '24px' }}>
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  style={{
                    height: '4px',
                    flex: 1,
                    borderRadius: '2px',
                    backgroundColor: s <= step ? 'var(--accent-primary)' : 'var(--border)',
                    transition: 'background-color 0.2s ease',
                  }}
                />
              ))}
            </div>
          )}

          {/* Feedback Banners */}
          {errorMsg && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '12px 16px',
                backgroundColor: '#FEE2E2',
                color: '#991B1B',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.88rem',
                fontWeight: 600,
                marginBottom: '20px',
              }}
            >
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && step !== 4 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '12px 16px',
                backgroundColor: 'var(--success-light)',
                color: 'var(--success)',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.88rem',
                fontWeight: 600,
                marginBottom: '20px',
              }}
            >
              <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
              <span>{successMsg}</span>
            </div>
          )}

          {/* STEP 1: Enter Email */}
          {step === 1 && (
            <form onSubmit={handleRequestOtp} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div>
                <label className="form-label" style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px', display: 'block' }}>Registered Email</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="name@domain.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoFocus
                  />
                  <Mail size={17} style={{ position: 'absolute', right: '14px', top: '13px', color: 'var(--text-muted)' }} />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !email.trim()}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', justifyContent: 'center', fontWeight: 700, marginTop: '4px' }}
              >
                {loading ? 'Sending Verification Code...' : 'Send 6-Digit Code'}
                <ArrowRight size={16} />
              </button>
            </form>
          )}

          {/* STEP 2: Enter 6-Digit OTP */}
          {step === 2 && (
            <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              {devOtp && (
                <div style={{
                  padding: '14px 16px',
                  backgroundColor: '#FEF3C7',
                  border: '1px solid #FCD34D',
                  borderRadius: 'var(--radius-md)',
                  color: '#92400E'
                }}>
                  <div style={{ fontWeight: 700, fontSize: '0.84rem', marginBottom: '4px' }}>
                    💡 Verification Code:
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <span style={{ fontFamily: 'monospace', fontSize: '1.4rem', fontWeight: 900, letterSpacing: '4px', color: '#151515' }}>
                      {devOtp}
                    </span>
                    <button
                      type="button"
                      onClick={() => setOtp(devOtp)}
                      className="btn btn-primary btn-sm"
                      style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                    >
                      Auto-fill
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className="form-label" style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px', display: 'block', textAlign: 'center' }}>
                  Enter 6-Digit Code
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    maxLength={6}
                    className="form-input"
                    placeholder="123456"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    style={{
                      fontFamily: 'monospace',
                      fontSize: '1.4rem',
                      letterSpacing: '8px',
                      textAlign: 'center',
                      fontWeight: 800,
                    }}
                    required
                    autoFocus
                  />
                  <KeyRound size={17} style={{ position: 'absolute', right: '14px', top: '13px', color: 'var(--text-muted)' }} />
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px', textAlign: 'center' }}>
                  Code valid for 15 minutes.
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || otp.trim().length !== 6}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', justifyContent: 'center', fontWeight: 700 }}
              >
                {loading ? 'Verifying Code...' : 'Verify Code & Proceed'}
                <ArrowRight size={16} />
              </button>

              <div style={{ textAlign: 'center', paddingTop: '4px' }}>
                {canResend ? (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={loading}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--accent-primary)',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                    }}
                  >
                    <RefreshCw size={14} /> Resend New Code
                  </button>
                ) : (
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    Resend code in <strong>{resendCountdown}s</strong>
                  </span>
                )}
              </div>
            </form>
          )}

          {/* STEP 3: Enter New Password */}
          {step === 3 && (
            <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div>
                <label className="form-label" style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px', display: 'block' }}>New Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="form-input"
                    placeholder="At least 8 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={8}
                    autoFocus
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

              <div>
                <label className="form-label" style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px', display: 'block' }}>Confirm New Password</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    className="form-input"
                    placeholder="Re-enter your new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={8}
                  />
                  <Lock size={17} style={{ position: 'absolute', right: '14px', top: '13px', color: 'var(--text-muted)' }} />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !newPassword || !confirmPassword}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', justifyContent: 'center', fontWeight: 700 }}
              >
                {loading ? 'Securing Password...' : '🔒 Reset Password'}
              </button>
            </form>
          )}

          {/* STEP 4: Success Confirmation */}
          {step === 4 && (
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              <div
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent-primary)',
                  color: '#151515',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 20px',
                }}
              >
                <CheckCircle2 size={36} />
              </div>

              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '8px', color: 'var(--text-primary)' }}>
                Password Updated!
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.5, marginBottom: '24px' }}>
                Your account password has been updated. You can now sign in with your new credentials.
              </p>

              <button
                type="button"
                onClick={() => router.push('/login')}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', justifyContent: 'center', fontWeight: 700 }}
              >
                Go to Sign In <ArrowRight size={16} />
              </button>
            </div>
          )}
        </div>

        {/* Security badge footer */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '24px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          <ShieldCheck size={14} /> Gather 256-Bit Cryptographic Account Protection
        </div>

      </div>
    </div>
  );
}
