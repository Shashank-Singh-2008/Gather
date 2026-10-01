import React from 'react';
import { XCircle, ArrowLeft, RefreshCw } from 'lucide-react';

export default function PaymentFailedPage() {
  return (
    <div style={{ padding: '64px 0 96px', backgroundColor: 'var(--bg-primary)' }}>
      <div className="container" style={{ maxWidth: '640px', textAlign: 'center' }}>
        <div className="gather-card" style={{ padding: '48px 36px' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            backgroundColor: 'var(--danger-light)',
            color: 'var(--danger)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px'
          }}>
            <XCircle size={36} />
          </div>

          <div className="eyebrow" style={{ color: 'var(--danger)', marginBottom: '8px' }}>PAYMENT DECLINED</div>
          <h1 className="editorial-title" style={{ fontSize: '2.2rem', marginBottom: '14px' }}>
            Transaction Incomplete
          </h1>

          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '28px' }}>
            Your banking institution was unable to authenticate this transfer. No charges were made to your card or account.
          </p>

          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href="/checkout" className="btn btn-primary btn-lg">
              <RefreshCw size={16} /> Try Again
            </a>
            <a href="/events" className="btn btn-secondary btn-lg">
              Return to Events
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
