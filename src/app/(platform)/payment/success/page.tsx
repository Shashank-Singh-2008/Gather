'use client';

import React, { useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import confetti from 'canvas-confetti';
import { CheckCircle2, Ticket } from 'lucide-react';

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const ticketId = searchParams.get('ticketId') || 'tkt-ai-994827';
  const txnId = searchParams.get('txnId') || 'TXN_GATH_994812';
  const eventName = searchParams.get('event') || 'Global AI Builders Summit 2026';
  const tierName = searchParams.get('tier') || 'Full Pro Pass';

  useEffect(() => {
    try {
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 } });
    } catch {}
  }, []);

  return (
    <div style={{ padding: '64px 0 96px', backgroundColor: 'var(--bg-primary)' }}>
      <div className="container" style={{ maxWidth: '640px', textAlign: 'center' }}>
        <div className="gather-card" style={{ padding: '48px 36px' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            backgroundColor: 'var(--accent-primary)',
            color: '#151515',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px'
          }}>
            <CheckCircle2 size={36} />
          </div>

          <div className="eyebrow" style={{ color: '#527200', marginBottom: '8px' }}>PAYMENT CONFIRMED</div>
          <h1 className="editorial-title" style={{ fontSize: '2.2rem', marginBottom: '14px' }}>
            You&apos;re Confirmed for {eventName}!<span className="gather-dot" />
          </h1>

          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '28px' }}>
            Transaction ID: <strong>{txnId}</strong><br />
            Your {tierName} has been issued with an official QR check-in token.
          </p>

          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href={`/tickets/${encodeURIComponent(ticketId)}`} className="btn btn-accent btn-lg">
              <Ticket size={18} /> View Digital QR Ticket
            </a>
            <a href="/dashboard" className="btn btn-secondary btn-lg">
              Go to Dashboard
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div style={{ padding: '120px 0', textAlign: 'center', color: 'var(--text-muted)' }}>Confirming payment...</div>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
