'use client';

import React, { useState } from 'react';
import { 
  Check, Sparkles, Zap, Trophy, ShieldCheck, 
  HelpCircle, ChevronDown, ChevronUp, ArrowRight, Calculator 
} from 'lucide-react';

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');
  const [attendees, setAttendees] = useState(350);
  const [ticketPrice, setTicketPrice] = useState(999);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const formatINR = (n: number) => {
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  // Calculator logic
  const isFreeEvent = ticketPrice === 0;
  const grossRevenue = attendees * ticketPrice;
  const platformFeeRate = isFreeEvent ? 0 : 0.025; // 2.5% fee on paid tickets
  const platformFee = Math.round(grossRevenue * platformFeeRate);
  const netEarnings = grossRevenue - platformFee;

  const plans = [
    {
      name: 'Community & Meetups',
      tagline: 'Ideal for local tech meetups, student clubs, and free workshops.',
      monthlyPrice: 0,
      annualPrice: 0,
      period: 'Forever Free',
      badge: 'COMMUNITY',
      highlight: false,
      ctaText: 'Start for Free',
      ctaHref: '/organizer/events/new',
      features: [
        'Unlimited free event listings',
        'Cryptographic QR code tickets',
        'Real-time check-in scanner desk',
        'Custom attendee intake forms',
        'Basic email attendee broadcasts',
        'Public community event directory',
      ],
    },
    {
      name: 'Pro Conferences',
      tagline: 'Full-suite ticketing and badge scanning for paid developer conferences.',
      monthlyPrice: 2499,
      annualPrice: 1999,
      period: '/ month',
      badge: 'PRO CONFERENCES',
      highlight: true,
      ctaText: 'Launch Pro Event',
      ctaHref: '/organizer/events/new',
      features: [
        'Everything in Community, plus:',
        'Lowest ticket processing fee (2.5%)',
        'Multi-tier ticketing & discount codes',
        'Fast payout settlement to bank/UPI',
        'Custom organizer branding & subdomains',
        'Scannable digital certificates & badges',
        'Multi-volunteer check-in scanner seats',
        'Priority technical support desk',
      ],
    },
    {
      name: 'Hackathon & Scale',
      tagline: 'End-to-end operational engine for multi-round global hackathons.',
      monthlyPrice: 9999,
      annualPrice: 7999,
      period: '/ month',
      badge: 'HACKATHON ENGINE',
      highlight: false,
      ctaText: 'Host a Hackathon',
      ctaHref: '/organizer/events/new',
      features: [
        'Everything in Pro, plus:',
        'Multi-round submission review portal',
        'Weighted rubric judging workspace',
        'Live dynamic score leaderboard',
        'Team formation & matchmaking hub',
        'Automated participant certificates',
        'Dedicated hackathon ops coordinator',
        'Full REST API and webhook integrations',
      ],
    },
  ];

  const faqs = [
    {
      q: 'Are free events truly free to host on Gather?',
      a: 'Yes, 100% free! If your event has free tickets, Gather charges ₹0 in platform fees, ticket costs, or check-in scanner fees. You get full access to the QR scanner desk and attendee forms.',
    },
    {
      q: 'How and when do organizers receive ticket revenue payouts?',
      a: 'Ticket sales are processed via Stripe or Razorpay. Net revenue is automatically settled to your verified bank account or UPI ID on a weekly schedule, with full accounting exports in Organizer Finance.',
    },
    {
      q: 'Can we switch between Monthly and Annual billing anytime?',
      a: 'Yes, you can upgrade, downgrade, or cancel your subscription at any point from your Organizer Console. Annual plans include 2 months free.',
    },
    {
      q: 'Do you offer non-profit or student community grants?',
      a: 'Absolutely! Verified student tech societies and open-source foundations receive up to a 50% discount on Pro plans. Contact support@gather.build with your university or GitHub organization link.',
    },
  ];

  return (
    <div style={{ padding: 'clamp(44px, 6vw, 84px) 0 96px', backgroundColor: 'transparent', position: 'relative', overflow: 'hidden' }}>
      {/* Animated Ambient Glows */}
      <div className="section-ambient-backdrop">
        <div className="ambient-glow-orb ambient-glow-orb-lime" style={{ top: '8%', left: '10%', opacity: 0.65 }} />
        <div className="ambient-glow-orb ambient-glow-orb-purple" style={{ top: '25%', right: '5%', opacity: 0.7 }} />
        <div className="ambient-glow-orb ambient-glow-orb-cyan" style={{ bottom: '15%', left: '25%', opacity: 0.5 }} />
      </div>

      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{ maxWidth: '820px', margin: '0 auto clamp(36px, 5vw, 56px)', textAlign: 'center' }}>
          <div className="eyebrow" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: 'var(--white)',
            padding: '6px 14px',
            borderRadius: 'var(--radius-pill)',
            border: '1px solid var(--border)',
            marginBottom: '20px',
            boxShadow: 'var(--shadow-subtle)'
          }}>
            <span className="pulse-beacon" />
            TRANSPARENT, SCALABLE PRICING
          </div>

          <h1 className="editorial-title hero-title">
            Predictable plans for builders & organizers<span className="gather-dot hero-dot" />
          </h1>

          <p className="hero-subtitle">
            Zero hidden charges. Free for free events. Scalable infrastructure for multi-track conferences and high-stakes hackathons.
          </p>

          {/* Monthly / Annual Billing Toggle Switch */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            backgroundColor: 'var(--white)',
            padding: '5px',
            borderRadius: 'var(--radius-pill)',
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow-subtle)',
            gap: '6px'
          }}>
            <button
              onClick={() => setBillingCycle('monthly')}
              style={{
                border: 'none',
                background: billingCycle === 'monthly' ? 'var(--btn-primary-bg)' : 'transparent',
                color: billingCycle === 'monthly' ? 'var(--btn-primary-text)' : 'var(--text-secondary)',
                fontWeight: 700,
                fontSize: '0.86rem',
                padding: '8px 18px',
                borderRadius: 'var(--radius-pill)',
                cursor: 'pointer',
                transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle('annual')}
              style={{
                border: 'none',
                background: billingCycle === 'annual' ? 'var(--btn-primary-bg)' : 'transparent',
                color: billingCycle === 'annual' ? 'var(--btn-primary-text)' : 'var(--text-secondary)',
                fontWeight: 700,
                fontSize: '0.86rem',
                padding: '8px 18px',
                borderRadius: 'var(--radius-pill)',
                cursor: 'pointer',
                transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              Annual
              <span style={{
                backgroundColor: 'var(--accent-primary)',
                color: '#121310',
                fontSize: '0.72rem',
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: 'var(--radius-pill)'
              }}>
                SAVE 20%
              </span>
            </button>
          </div>
        </div>

        {/* 3 Tier Pricing Cards Grid */}
        <div className="grid-cards" style={{ alignItems: 'stretch', marginBottom: 'clamp(56px, 8vw, 84px)' }}>
          {plans.map((plan) => {
            const price = billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;
            const isPopular = plan.highlight;

            return (
              <div
                key={plan.name}
                className={isPopular ? 'gather-card pricing-popular-card' : 'gather-card'}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  padding: 'clamp(24px, 4vw, 36px)',
                  position: 'relative',
                  overflow: isPopular ? 'visible' : undefined,
                }}
              >
                {/* Floating Badge */}
                {isPopular && (
                  <div
                    className="floating-pill"
                    style={{
                      position: 'absolute',
                      top: '-14px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      backgroundColor: 'var(--accent-primary)',
                      color: '#121310',
                      fontWeight: 800,
                      fontSize: '0.72rem',
                      letterSpacing: '0.08em',
                      padding: '4px 14px',
                      borderRadius: 'var(--radius-pill)',
                      boxShadow: '0 4px 14px rgba(207, 255, 63, 0.45)',
                      zIndex: 20,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    MOST POPULAR
                  </div>
                )}

                <div style={{ marginBottom: '18px' }}>
                  <div className="eyebrow" style={{ color: isPopular ? 'var(--text-primary)' : 'var(--text-secondary)', marginBottom: '8px' }}>
                    {plan.badge}
                  </div>
                  <h3 style={{ fontSize: '1.45rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '8px' }}>
                    {plan.name}
                  </h3>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5, minHeight: '42px' }}>
                    {plan.tagline}
                  </p>
                </div>

                {/* Price Display */}
                <div style={{
                  padding: '20px 0',
                  borderTop: '1px solid var(--border-secondary)',
                  borderBottom: '1px solid var(--border-secondary)',
                  marginBottom: '24px',
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '6px'
                }}>
                  <span style={{ fontSize: 'clamp(2.2rem, 4vw, 2.8rem)', fontWeight: 800, letterSpacing: '-0.03em' }}>
                    {price === 0 ? '₹0' : `₹${formatINR(price)}`}
                  </span>
                  <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {price === 0 ? plan.period : plan.period}
                  </span>
                </div>

                {/* Feature Checklist */}
                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 32px', display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                  {plan.features.map((feat, idx) => (
                    <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '0.88rem', lineHeight: 1.4 }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '18px',
                        height: '18px',
                        borderRadius: '50%',
                        backgroundColor: isPopular ? 'var(--accent-primary)' : 'var(--badge-neutral-bg)',
                        color: isPopular ? '#121310' : 'var(--text-primary)',
                        flexShrink: 0,
                        marginTop: '1px'
                      }}>
                        <Check size={12} strokeWidth={3} />
                      </span>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                {/* Action CTA */}
                <a
                  href={plan.ctaHref}
                  className={`btn ${isPopular ? 'btn-accent' : 'btn-primary'}`}
                  style={{ width: '100%', padding: '12px 0', fontWeight: 700 }}
                >
                  {plan.ctaText} <ArrowRight size={15} />
                </a>
              </div>
            );
          })}
        </div>

        {/* Interactive Event Revenue & Economics Calculator */}
        <div className="gather-card interactive-calc-card" style={{
          padding: 'clamp(28px, 5vw, 48px)',
          marginBottom: 'clamp(56px, 8vw, 84px)',
          border: '1px solid var(--border)'
        }}>
          <div style={{ maxWidth: '640px', marginBottom: '32px' }}>
            <div className="eyebrow" style={{ color: 'var(--text-primary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Calculator size={15} /> INTERACTIVE CALCULATOR
            </div>
            <h2 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '10px' }}>
              Estimate your event economics
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              Adjust attendee attendance and ticket price to see your estimated net payout with Gather's 2.5% platform fee.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '36px', alignItems: 'center' }}>
            {/* Sliders Column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 600, fontSize: '0.92rem' }}>
                  <span>Expected Attendees</span>
                  <span style={{ fontWeight: 800, color: 'var(--text-primary)' }}>{formatINR(attendees)}</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="2500"
                  step="50"
                  value={attendees}
                  onChange={(e) => setAttendees(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#151515', cursor: 'pointer' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  <span>50</span>
                  <span>1,200</span>
                  <span>2,500+</span>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontWeight: 600, fontSize: '0.92rem' }}>
                  <span>Average Ticket Price</span>
                  <span style={{ fontWeight: 800, color: 'var(--text-primary)' }}>
                    {ticketPrice === 0 ? 'Free (₹0)' : `₹${formatINR(ticketPrice)}`}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="4000"
                  step="100"
                  value={ticketPrice}
                  onChange={(e) => setTicketPrice(Number(e.target.value))}
                  style={{ width: '100%', accentColor: '#151515', cursor: 'pointer' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  <span>Free (₹0)</span>
                  <span>₹2,000</span>
                  <span>₹4,000</span>
                </div>
              </div>
            </div>

            {/* Results Display Box */}
            <div style={{
              backgroundColor: 'var(--bg-primary)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: '28px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>Gross Ticket Revenue</span>
                <span style={{ fontSize: '1.25rem', fontWeight: 700 }}>₹{formatINR(grossRevenue)}</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>Gather Fee ({isFreeEvent ? '0%' : '2.5%'})</span>
                <span style={{ fontSize: '1.1rem', fontWeight: 600, color: isFreeEvent ? '#10B981' : 'var(--text-secondary)' }}>
                  {isFreeEvent ? '₹0 (Free Event)' : `- ₹${formatINR(platformFee)}`}
                </span>
              </div>

              <div style={{
                paddingTop: '16px',
                borderTop: '1px solid var(--border)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline'
              }}>
                <div>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
                    ESTIMATED NET PAYOUT
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#10B981', fontWeight: 600 }}>Direct weekly bank settlement</div>
                </div>
                <div style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', fontWeight: 800, color: 'var(--text-primary)' }}>
                  ₹{formatINR(netEarnings)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Pricing FAQ Accordion */}
        <div style={{ maxWidth: '820px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div className="eyebrow" style={{ marginBottom: '6px' }}>HAVE QUESTIONS?</div>
            <h2 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)', fontWeight: 800, letterSpacing: '-0.03em' }}>
              Frequently Asked Questions
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="gather-card"
                  style={{
                    padding: 'clamp(16px, 3.5vw, 22px)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{faq.q}</h3>
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </div>

                  {isOpen && (
                    <p style={{ marginTop: '12px', fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
