'use client';

import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Mail, ShieldCheck } from 'lucide-react';

export default function HelpCenterPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How does Gather QR check-in work at in-person conferences?',
      a: 'When you register for an event, a unique, cryptographically signed QR code token is generated on your digital ticket. At the venue entrance, desk volunteers scan your QR code with the Gather check-in scanner for instantaneous admittance and badge printing.'
    },
    {
      q: 'How are hackathon submissions evaluated?',
      a: 'Organizers set up weighted scoring rubrics (e.g. 30% Innovation, 30% Technical Architecture, 20% UX, 20% Presentation). Assigned industry judges evaluate projects through the focused Judging Portal with 0–10 sliders. Scores are automatically aggregated in real time on the live leaderboard.'
    },
    {
      q: 'How do payouts work for event ticket revenue?',
      a: 'Gather processes attendee payments via Stripe and Razorpay. Organizers configure their bank account, UPI ID, or GST details in Organizer Finance. Net earnings are settled directly to the bank account on a standard weekly cycle.'
    },
    {
      q: 'How can I verify a digital certificate?',
      a: 'Every digital certificate issued on Gather has an immutable URL (/certificates/:certificateId) and dynamic QR verification seal. Anyone can scan or visit the verification link to inspect the authentic recipient and issuer signatures.'
    }
  ];

  return (
    <div style={{ padding: '48px 0 96px', backgroundColor: 'transparent', position: 'relative', overflow: 'hidden' }}>
      {/* Animated Ambient Backdrops */}
      <div className="section-ambient-backdrop">
        <div className="ambient-glow-orb ambient-glow-orb-lime" style={{ top: '10%', left: '-5%', opacity: 0.6 }} />
        <div className="ambient-glow-orb ambient-glow-orb-purple" style={{ bottom: '15%', right: '-5%', opacity: 0.65 }} />
      </div>

      <div className="container" style={{ maxWidth: '780px', position: 'relative', zIndex: 1 }}>
        <div style={{ marginBottom: '36px' }}>
          <div className="eyebrow" style={{ marginBottom: '6px' }}>KNOWLEDGE BASE & SUPPORT</div>
          <h1 className="editorial-title" style={{ fontSize: '2.4rem' }}>
            Help Center & FAQ<span className="gather-dot" />
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', marginBottom: '16px' }}>
            Answers to common questions regarding ticketing, event operations, hackathon judging, and digital certificates.
          </p>

          <a
            href="/pricing"
            className="gather-card"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 20px',
              backgroundColor: 'var(--white)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              textDecoration: 'none',
              transition: 'all 0.2s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="pulse-beacon" />
              <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                Looking for platform pricing & fees?
              </span>
            </div>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              View Pricing & Calculator →
            </span>
          </a>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '48px' }}>
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="gather-card"
                style={{ padding: 'clamp(16px, 3.5vw, 24px)', cursor: 'pointer' }}
                onClick={() => setOpenFaq(isOpen ? null : idx)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{faq.q}</h3>
                  {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>

                {isOpen && (
                  <p style={{ marginTop: '14px', fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Support Ticket Box */}
        <div className="gather-card-dark" style={{
          padding: 'clamp(20px, 4vw, 32px)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Subtle ambient accent glow */}
          <div style={{
            position: 'absolute',
            top: '-20%',
            right: '-10%',
            width: '240px',
            height: '240px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(207, 255, 63, 0.15) 0%, transparent 70%)',
            pointerEvents: 'none',
            filter: 'blur(40px)'
          }} />

          <div style={{ position: 'relative', zIndex: 1 }}>
            <div className="eyebrow" style={{ color: 'var(--accent-primary)', marginBottom: '8px' }}>DIRECT SUPPORT</div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '8px', color: '#FFFFFF' }}>Need assistance with an event or competition?</h2>
            <p style={{ color: '#AAAAAA', fontSize: '0.92rem', marginBottom: '20px', lineHeight: 1.6 }}>
              Our technical support team is available 24/7 for event organizers and competition participants.
            </p>
            <a href="mailto:support@gather.build" className="btn btn-accent">
              <Mail size={16} /> Contact Support Desk
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
