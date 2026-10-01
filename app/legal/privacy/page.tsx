import React from 'react';

export default function PrivacyPolicyPage() {
  return (
    <div style={{ padding: '48px 0 96px', backgroundColor: 'var(--bg-primary)' }}>
      <div className="container" style={{ maxWidth: '780px' }}>
        <div className="eyebrow" style={{ marginBottom: '8px' }}>DATA GOVERNANCE</div>
        <h1 className="editorial-title" style={{ fontSize: '2.4rem', marginBottom: '24px' }}>
          Privacy Policy<span className="gather-dot" />
        </h1>

        <div className="gather-card" style={{ padding: '36px', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
          <p style={{ marginBottom: '18px' }}>
            Gather takes developer privacy and security seriously. We do not sell your personal data or telemetry to third parties.
          </p>

          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', margin: '20px 0 8px' }}>
            Information We Collect
          </h3>
          <p style={{ marginBottom: '18px' }}>
            We collect your name, email, GitHub handle, and registration form answers solely to facilitate event admittance, digital tickets, and hackathon judging.
          </p>

          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', margin: '20px 0 8px' }}>
            QR Code Security
          </h3>
          <p>
            Digital ticket QR codes contain cryptographically signed tokens and do not expose sensitive personal information in plaintext.
          </p>
        </div>
      </div>
    </div>
  );
}
