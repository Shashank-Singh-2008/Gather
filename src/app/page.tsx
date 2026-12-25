import React from 'react';
import { db } from '@/lib/db';
import EventCard from '@/components/cards/EventCard';
import HackathonCard from '@/components/cards/HackathonCard';
import HeroSearch from '@/components/search/HeroSearch';
import { ArrowRight, ShieldCheck, Terminal, Trophy, Users } from 'lucide-react';

export default function HomePage() {
  const events = db.getEvents();
  const hackathons = db.getHackathons();

  return (
    <div style={{ paddingBottom: '96px' }}>
      {/* 1. EDITORIAL HERO SECTION */}
      <section style={{
        paddingTop: 'clamp(44px, 7vw, 84px)',
        paddingBottom: 'clamp(40px, 6vw, 72px)',
        borderBottom: '1px solid var(--border)',
        backgroundColor: 'transparent',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Animated Hero Aurora Backdrop */}
        <div className="section-ambient-backdrop">
          <div className="ambient-glow-orb ambient-glow-orb-lime" style={{ top: '-10%', left: '15%' }} />
          <div className="ambient-glow-orb ambient-glow-orb-purple" style={{ top: '20%', right: '10%' }} />
        </div>

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: '880px', margin: '0 auto', textAlign: 'center' }}>
            <div className="eyebrow" style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'var(--white)',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              padding: '6px 14px',
              borderRadius: 'var(--radius-pill)',
              border: '1px solid var(--border)',
              marginBottom: '20px',
              boxShadow: 'var(--shadow-subtle)'
            }}>
              <span className="pulse-beacon" />
              FIND YOUR NEXT ROOM FULL OF IDEAS
            </div>

            <h1 className="editorial-title hero-title">
              Go where interesting things happen<span className="gather-dot hero-dot" />
            </h1>

            <p className="hero-subtitle">
              Discover developer conferences, join multi-round hackathons, and connect with engineers building the future of software and intelligence.
            </p>

            {/* Quick Search Box */}
            <HeroSearch />

            {/* Category Tags */}
            <div className="category-chips-container">
              {['AI & LLMs', 'Systems & Rust', 'Frontend & React', 'Open Source', 'Autonomous Agents'].map((tag) => (
                <a
                  key={tag}
                  href={`/events?q=${encodeURIComponent(tag)}`}
                  className="category-chip"
                >
                  {tag}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. UPCOMING EVENTS */}
      <section style={{ padding: 'clamp(40px, 5vw, 72px) 0', position: 'relative', overflow: 'hidden' }}>
        <div className="section-ambient-backdrop">
          <div className="ambient-glow-orb ambient-glow-orb-cyan" style={{ top: '10%', right: '-5%' }} />
        </div>

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="section-header-row">
            <div>
              <div className="eyebrow" style={{ marginBottom: '6px' }}>CURATED SCHEDULE</div>
              <h2 className="section-heading">
                Upcoming Technical Events
              </h2>
            </div>
            <a href="/events" className="btn btn-secondary btn-sm section-header-btn">
              All Events <ArrowRight size={14} className="btn-icon-xs" />
            </a>
          </div>

          <div className="grid-cards">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURED HACKATHONS */}
      <section style={{ padding: 'clamp(40px, 5vw, 72px) 0', borderTop: '1px solid var(--border)', backgroundColor: 'transparent', position: 'relative', overflow: 'hidden' }}>
        <div className="section-ambient-backdrop">
          <div className="ambient-glow-orb ambient-glow-orb-purple" style={{ bottom: '-10%', left: '-5%' }} />
          <div className="ambient-glow-orb ambient-glow-orb-lime" style={{ top: '20%', right: '15%', opacity: 0.5 }} />
        </div>

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="section-header-row">
            <div>
              <div className="eyebrow" style={{ marginBottom: '6px' }}>HIGH-STAKES COMPETITION</div>
              <h2 className="section-heading">
                Live & Upcoming Hackathons
              </h2>
            </div>
            <a href="/hackathons" className="btn btn-secondary btn-sm section-header-btn">
              View Hackathons <ArrowRight size={14} className="btn-icon-xs" />
            </a>
          </div>

          <div className="grid-cards">
            {hackathons.map((hackathon) => (
              <HackathonCard key={hackathon.id} hackathon={hackathon} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. DARK FEATURE & PLATFORM METRICS SECTION */}
      <section className="cyber-metrics-section" style={{
        color: '#FFFFFF',
        padding: 'clamp(48px, 7vw, 96px) 0',
      }}>
        {/* Animated Cyber Grid Overlay & Sweeping Scanline */}
        <div className="cyber-grid-overlay" />
        <div className="cyber-scanline" />
        <div className="section-ambient-backdrop">
          <div className="ambient-glow-orb ambient-glow-orb-lime" style={{ top: '10%', left: '40%', opacity: 0.25 }} />
        </div>

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ maxWidth: '780px', marginBottom: 'clamp(32px, 5vw, 48px)' }}>
            <div className="eyebrow" style={{ color: 'var(--accent-primary)', marginBottom: '12px' }}>
              PRODUCTION-GRADE PLATFORM
            </div>
            <h2 className="metrics-section-heading">
              Engineered for seamless check-in, transparent judging, and zero friction.
            </h2>
            <p className="metrics-section-sub">
              Whether you are hosting a 50-person systems meetup or a 48-hour global AI hackathon with 2,000 hackers, Gather provides the complete operational infrastructure.
            </p>
          </div>

          <div className="grid-metrics">
            <div className="gather-card-dark metric-card">
              <Terminal size={22} className="metric-icon" color="var(--accent-primary)" />
              <div className="metric-number">
                120k+
              </div>
              <div className="metric-label">Verified Developers & Hackers</div>
            </div>

            <div className="gather-card-dark metric-card">
              <ShieldCheck size={22} className="metric-icon" color="var(--accent-primary)" />
              <div className="metric-number">
                99.98%
              </div>
              <div className="metric-label">Sub-second QR Check-in Uptime</div>
            </div>

            <div className="gather-card-dark metric-card">
              <Trophy size={22} className="metric-icon" color="var(--accent-primary)" />
              <div className="metric-number">
                $1.8M+
              </div>
              <div className="metric-label">Hackathon Prize Pools Distributed</div>
            </div>

            <div className="gather-card-dark metric-card">
              <Users size={22} className="metric-icon" color="var(--accent-primary)" />
              <div className="metric-number">
                1,400+
              </div>
              <div className="metric-label">Community Meetups & Confs</div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. ORGANIZER CTA */}
      <section style={{ padding: '36px 16px 48px', margin: 'clamp(32px, 4vw, 56px) 0 0' }}>
        <div className="container organizer-cta-container" style={{
          paddingTop: '100px',
          paddingBottom: '120px',
          paddingLeft: '32px',
          paddingRight: '32px',
          background: 'linear-gradient(135deg, #CFFF3F 0%, #B8F22A 50%, #9FE015 100%)',
          backgroundColor: '#CFFF3F',
          color: '#0F100D',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}>
          {/* Animated Flowing Bokeh Orbs inside CTA */}
          <div className="cta-ambient-orb cta-ambient-orb-1" />
          <div className="cta-ambient-orb cta-ambient-orb-2" />

          <div style={{ position: 'relative', zIndex: 1, maxWidth: '780px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div className="eyebrow" style={{ color: '#273C07', marginBottom: '10px', fontWeight: 800, letterSpacing: '0.06em' }}>
              FOR EVENT ORGANIZERS & BUILDERS
            </div>

            <h2 className="cta-heading" style={{ color: '#0F100D' }}>
              Host your next developer conference or hackathon on Gather.
            </h2>

            <p className="cta-sub" style={{ color: 'rgba(15, 16, 13, 0.88)' }}>
              Launch in minutes with our 10-step event builder, custom registration forms, scannable QR tickets, and transparent scoring rubrics.
            </p>

            <div className="cta-button-group">
              <a href="/organizer/events/new" className="btn btn-primary cta-btn" style={{ backgroundColor: '#0F100D', color: '#FFFFFF', fontWeight: 700, border: 'none', boxShadow: '0 8px 24px rgba(15, 16, 13, 0.28)' }}>
                Create an Event in 10 Steps
              </a>
              <a href="/organizer/dashboard" className="btn btn-secondary cta-btn" style={{ backgroundColor: 'rgba(15, 16, 13, 0.08)', color: '#0F100D', border: '1px solid rgba(15, 16, 13, 0.22)', backdropFilter: 'blur(8px)', fontWeight: 600 }}>
                Organizer Dashboard
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
