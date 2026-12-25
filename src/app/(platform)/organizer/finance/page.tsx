'use client';

import React, { useState, useEffect } from 'react';
import { DollarSign, ArrowLeft, Download, CheckCircle2, ShieldCheck, Building2, Lock } from 'lucide-react';
import { getSession, UserSession } from '@/lib/auth';

export default function OrganizerFinancePage() {
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [bankAccount, setBankAccount] = useState('HDFC0001824 •••• 9924');
  const [upiId, setUpiId] = useState('gather.organizer@okhdfcbank');
  const [gstin, setGstin] = useState('29AAAAA0000A1Z5');
  const [saved, setSaved] = useState(false);

  React.useEffect(() => {
    const session = getSession();
    setCurrentUser(session);
    setAuthChecked(true);
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  if (!authChecked) {
    return <div style={{ padding: '120px 0', textAlign: 'center', color: 'var(--text-muted)' }}>Loading finance ledger...</div>;
  }

  if (!currentUser) {
    return (
      <div style={{ padding: '80px 0 120px', backgroundColor: 'var(--bg-primary)' }}>
        <div className="container" style={{ maxWidth: '520px' }}>
          <div className="gather-card" style={{ padding: '48px 36px', textAlign: 'center' }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              backgroundColor: 'var(--bg-primary)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              color: 'var(--text-primary)'
            }}>
              <Lock size={26} />
            </div>
            <div className="eyebrow" style={{ marginBottom: '8px' }}>ORGANIZER ACCESS REQUIRED</div>
            <h1 className="editorial-title" style={{ fontSize: '1.85rem', marginBottom: '12px' }}>
              Finance & Settlements
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.5, marginBottom: '28px' }}>
              Bank account credentials, GST ledger, and payout statements are protected behind organizer authentication.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <a
                href={`/login?role=ORGANIZER&redirect=${encodeURIComponent('/organizer/finance')}`}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', fontWeight: 700 }}
              >
                Log In as Organizer
              </a>
              <a
                href={`/signup?role=ORGANIZER&redirect=${encodeURIComponent('/organizer/finance')}`}
                className="btn btn-secondary btn-lg"
                style={{ width: '100%', fontWeight: 600 }}
              >
                Create Account
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0 96px', backgroundColor: 'var(--bg-primary)' }}>
      <div className="container" style={{ maxWidth: '920px' }}>
        <div style={{ marginBottom: '24px' }}>
          <a href="/organizer/dashboard" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.85rem',
            fontWeight: 600,
            color: 'var(--text-secondary)'
          }}>
            <ArrowLeft size={16} /> Organizer Dashboard
          </a>
        </div>

        <div style={{ marginBottom: '36px' }}>
          <div className="eyebrow" style={{ marginBottom: '6px' }}>SETTLEMENTS & PAYOUTS</div>
          <h1 className="editorial-title" style={{ fontSize: '2.4rem' }}>
            Organizer Finance<span className="gather-dot" />
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
            Transparent breakdown of gross ticket sales, platform fees, taxes, and automatic direct-to-bank settlements.
          </p>
        </div>

        {/* Financial Overview Cards */}
        <div className="grid-metrics" style={{
          gap: '20px',
          marginBottom: '36px'
        }}>
          <div className="gather-card" style={{ padding: '24px' }}>
            <div className="eyebrow" style={{ marginBottom: '6px' }}>GROSS REVENUE</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>₹14,50,000</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>From 842 ticket sales</div>
          </div>

          <div className="gather-card" style={{ padding: '24px' }}>
            <div className="eyebrow" style={{ marginBottom: '6px' }}>PLATFORM FEE (3%)</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-secondary)' }}>₹43,500</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Payment gateway & hosting</div>
          </div>

          <div className="gather-card" style={{ padding: '24px' }}>
            <div className="eyebrow" style={{ marginBottom: '6px' }}>GST (18%)</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-secondary)' }}>₹7,830</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Input tax credit compliant</div>
          </div>

          <div className="gather-card" style={{
            padding: '24px',
            border: '1px solid var(--accent-primary)',
            boxShadow: '0 0 20px rgba(207, 255, 63, 0.12)'
          }}>
            <div className="eyebrow" style={{ color: 'var(--accent-primary)', marginBottom: '6px' }}>NET SETTLED</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent-primary)' }}>₹13,98,670</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>Next payout: Every Friday</div>
          </div>
        </div>

        {/* Payout Settings Form */}
        <div className="gather-card" style={{ padding: 'clamp(20px, 5vw, 32px)', marginBottom: '36px' }}>
          <div className="eyebrow" style={{ marginBottom: '8px' }}>PAYOUT DETAILS</div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '20px' }}>Bank Account & Tax Configuration</h2>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <label className="form-label">Settlement Bank Account</label>
              <input
                type="text"
                className="form-input"
                value={bankAccount}
                onChange={(e) => setBankAccount(e.target.value)}
              />
            </div>

            <div>
              <label className="form-label">UPI ID for Instant Transfers</label>
              <input
                type="text"
                className="form-input"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
              />
            </div>

            <div>
              <label className="form-label">Business GSTIN (Optional for Invoicing)</label>
              <input
                type="text"
                className="form-input"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
              />
            </div>

            {saved && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--success)', fontSize: '0.85rem', fontWeight: 600 }}>
                <CheckCircle2 size={16} /> Payout preferences updated successfully!
              </div>
            )}

            <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start', marginTop: '10px' }}>
              Save Payout Settings
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
