import React from 'react';

export default function Footer() {
  return (
    <footer style={{
      backgroundColor: 'transparent',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderTop: '1px solid var(--border)',
      paddingTop: '56px',
      paddingBottom: '40px',
      marginTop: 'auto',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Subtle footer ambient aura */}
      <div className="section-ambient-backdrop">
        <div className="ambient-glow-orb ambient-glow-orb-purple" style={{ bottom: '-30%', right: '5%', opacity: 0.4 }} />
      </div>

      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        <div className="footer-links-grid" style={{ marginBottom: '48px' }}>
          {/* Brand Column */}
          <div className="footer-brand-col" style={{ maxWidth: '300px' }}>
            <div style={{
              fontSize: '1.45rem',
              fontWeight: 800,
              letterSpacing: '-0.04em',
              color: 'var(--text-primary)',
              marginBottom: '12px'
            }}>
              gather<span className="gather-dot" />
            </div>
            <p style={{
              fontSize: '0.9rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.6,
              marginBottom: '20px'
            }}>
              Go where interesting things happen. The modern platform for developer events, community meetups, and multi-round hackathons.
            </p>
            {/* Status indicator */}
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 12px',
              backgroundColor: 'var(--white)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-pill)',
              fontSize: '0.75rem',
              fontWeight: 600
            }}>
              <span style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                backgroundColor: '#10B981'
              }} />
              <span>All Systems Operational</span>
            </div>
          </div>

          {/* Column: Discover */}
          <div>
            <div className="eyebrow" style={{ marginBottom: '16px' }}>Discover</div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li><a href="/events" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Explore Events</a></li>
              <li><a href="/hackathons" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Live Hackathons</a></li>
              <li><a href="/search" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Global Directory</a></li>
            </ul>
          </div>

          {/* Column: Organizers */}
          <div>
            <div className="eyebrow" style={{ marginBottom: '16px' }}>Organizers</div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li><a href="/organizer/events/new" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Host an Event</a></li>
              <li><a href="/organizer/dashboard" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Organizer Hub</a></li>
              <li><a href="/organizer/finance" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Ticketing & Payouts</a></li>
            </ul>
          </div>

          {/* Column: Developers */}
          <div>
            <div className="eyebrow" style={{ marginBottom: '16px' }}>Platform</div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li><a href="/login" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Login Portal</a></li>
              <li><a href="/dashboard" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Participant Dashboard</a></li>
              <li><a href="/judge/evaluations" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Judging Portal</a></li>
              <li><a href="/certificates" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Digital Certificates</a></li>
              <li><a href="/admin" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Platform Administration</a></li>
            </ul>
          </div>

          {/* Column: Legal & Help */}
          <div>
            <div className="eyebrow" style={{ marginBottom: '16px' }}>Support & Legal</div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <li><a href="/help" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Help Center & FAQ</a></li>
              <li><a href="/legal/terms" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Terms of Service</a></li>
              <li><a href="/legal/privacy" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Privacy Policy</a></li>
              <li><a href="/legal/refunds" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Refund Guidelines</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: '1px solid var(--border-secondary)',
          paddingTop: '28px',
          gap: '16px'
        }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            © 2026 Gather Technologies Inc. Production Grade Architecture.
          </div>
          <div style={{ display: 'flex', gap: '20px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            <a href="/legal/terms">Terms</a>
            <a href="/legal/privacy">Privacy</a>
            <a href="/help">Documentation</a>
            <a href="https://github.com" target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
