import React from 'react';

export default function RefundPolicyPage() {
  return (
    <div style={{ padding: '48px 0 96px', backgroundColor: 'var(--bg-primary)' }}>
      <div className="container" style={{ maxWidth: '780px' }}>
        <div className="eyebrow" style={{ marginBottom: '8px' }}>FINANCIAL POLICIES</div>
        <h1 className="editorial-title" style={{ fontSize: '2.4rem', marginBottom: '24px' }}>
          Refund Policy<span className="gather-dot" />
        </h1>

        <div className="gather-card" style={{ padding: '36px', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
          <p style={{ marginBottom: '18px' }}>
            Paid event tickets on Gather are subject to the event organizer’s designated cancellation policy.
          </p>

          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', margin: '20px 0 8px' }}>
            Standard Refund Window
          </h3>
          <p style={{ marginBottom: '18px' }}>
            Attendees can request a 100% refund up to 7 days before an event start date. Platform processing fees are returned in full for event cancellations initiated by organizers.
          </p>

          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', margin: '20px 0 8px' }}>
            Ticket Reassignment
          </h3>
          <p>
            If you cannot attend, tickets can be reassigned directly to another attendee at no additional charge.
          </p>
        </div>
      </div>
    </div>
  );
}
