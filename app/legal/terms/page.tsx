import React from 'react';

export default function TermsOfServicePage() {
  return (
    <div style={{ padding: '48px 0 96px', backgroundColor: 'var(--bg-primary)' }}>
      <div className="container" style={{ maxWidth: '780px' }}>
        <div className="eyebrow" style={{ marginBottom: '8px' }}>LEGAL FRAMEWORK</div>
        <h1 className="editorial-title" style={{ fontSize: '2.4rem', marginBottom: '24px' }}>
          Terms of Service<span className="gather-dot" />
        </h1>

        <div className="gather-card" style={{ padding: '36px', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
          <p style={{ marginBottom: '18px' }}>
            Welcome to Gather. By creating an account, registering for events, organizing conferences, or participating in hackathons, you agree to comply with these terms.
          </p>

          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', margin: '20px 0 8px' }}>
            1. User Accounts & Integrity
          </h3>
          <p style={{ marginBottom: '18px' }}>
            Users must provide accurate information when registering for developer conferences and hackathon teams. Impersonation or fraudulent ticket claiming is strictly prohibited.
          </p>

          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', margin: '20px 0 8px' }}>
            2. Event Organizers & Ticketing
          </h3>
          <p style={{ marginBottom: '18px' }}>
            Organizers are responsible for maintaining accurate schedules and honoring ticket tiers. Gather provides payment processing and ticket verification infrastructure.
          </p>

          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', margin: '20px 0 8px' }}>
            3. Hackathons & Code Originality
          </h3>
          <p>
            All hackathon code submitted through the Gather submission engine must adhere to competition-specific rules. Plagiarism or pre-authored repositories will result in disqualification.
          </p>
        </div>
      </div>
    </div>
  );
}
