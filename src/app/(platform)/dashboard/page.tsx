'use client';

import React, { useState, useEffect } from 'react';
import { Registration, Hackathon, Certificate } from '@/lib/types';
import {
  Calendar, Award, QrCode, Clock, Lock
} from 'lucide-react';
import { getSession, UserSession } from '@/lib/auth';
import { registrationsApi, hackathonsApi, certificatesApi } from '@/lib/api';

export default function ParticipantDashboardPage() {
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [hackathons, setHackathons] = useState<Hackathon[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);

  useEffect(() => {
    const session = getSession();
    setCurrentUser(session);
    setAuthChecked(true);

    async function load() {
      const [regRes, hackRes, certRes] = await Promise.all([
        registrationsApi.getRegistrations(),
        hackathonsApi.getHackathons(),
        certificatesApi.getCertificates(),
      ]);

      if (regRes.success && Array.isArray(regRes.data)) setRegistrations(regRes.data);
      if (hackRes.success && Array.isArray(hackRes.data)) setHackathons(hackRes.data);
      if (certRes.success && Array.isArray(certRes.data)) setCertificates(certRes.data);
    }
    load();
  }, []);

  if (!authChecked) {
    return <div style={{ padding: '120px 0', textAlign: 'center', color: 'var(--text-muted)' }}>Loading your dashboard...</div>;
  }

  if (!currentUser) {
    return (
      <div style={{ padding: '80px 0 120px', backgroundColor: 'transparent' }}>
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
            <div className="eyebrow" style={{ marginBottom: '8px' }}>AUTHENTICATION REQUIRED</div>
            <h1 className="editorial-title" style={{ fontSize: '1.85rem', marginBottom: '12px' }}>
              Sign In to View Dashboard
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.5, marginBottom: '28px' }}>
              Access your digital event passes, hackathon submissions, and verified certificates.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <a
                href={`/login?redirect=${encodeURIComponent('/dashboard')}`}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', fontWeight: 700 }}
              >
                Log In to Continue
              </a>
              <a
                href={`/signup?redirect=${encodeURIComponent('/dashboard')}`}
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

  const firstName = currentUser.name?.split(' ')[0] || 'Builder';

  return (
    <div style={{ padding: '40px 0 96px', backgroundColor: 'transparent', position: 'relative', overflow: 'hidden' }}>
      {/* Animated Ambient Backdrops */}
      <div className="section-ambient-backdrop">
        <div className="ambient-glow-orb ambient-glow-orb-lime" style={{ top: '5%', right: '5%', opacity: 0.6 }} />
        <div className="ambient-glow-orb ambient-glow-orb-cyan" style={{ bottom: '15%', left: '10%', opacity: 0.55 }} />
      </div>

      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '36px',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <div className="eyebrow" style={{ marginBottom: '6px' }}>PARTICIPANT DASHBOARD</div>
            <h1 className="editorial-title" style={{ fontSize: '2.4rem' }}>
              Welcome back, {firstName}<span className="gather-dot" />
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <a href="/events" className="btn btn-primary">
              Explore New Events
            </a>
            <a href="/certificates" className="btn btn-secondary">
              <Award size={16} /> My Certificates
            </a>
          </div>
        </div>

        {/* Metric Highlights */}
        <div className="grid-metrics" style={{ marginBottom: '36px' }}>
          <div className="gather-card" style={{ padding: '24px' }}>
            <div className="eyebrow" style={{ marginBottom: '6px' }}>UPCOMING TICKETS</div>
            <div style={{ fontSize: '2rem', fontWeight: 800 }}>{registrations.length}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Active digital QR passes
            </div>
          </div>

          <div className="gather-card" style={{ padding: '24px' }}>
            <div className="eyebrow" style={{ marginBottom: '6px' }}>ACTIVE HACKATHONS</div>
            <div style={{ fontSize: '2rem', fontWeight: 800 }}>{hackathons.length}</div>
            <div style={{ fontSize: '0.8rem', color: '#10B981', marginTop: '4px', fontWeight: 600 }}>
              Live sprint underway
            </div>
          </div>

          <div className="gather-card" style={{ padding: '24px' }}>
            <div className="eyebrow" style={{ marginBottom: '6px' }}>CERTIFICATES</div>
            <div style={{ fontSize: '2rem', fontWeight: 800 }}>{certificates.length}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Verified credentials
            </div>
          </div>
        </div>

        {/* Digital Tickets & Upcoming Registrations Section */}
        <div style={{ marginBottom: '48px' }}>
          <div className="eyebrow" style={{ marginBottom: '8px' }}>ACCESS PASSES</div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '20px' }}>
            Your Digital Tickets
          </h2>

          <div className="grid-cards">
            {registrations.map((reg) => (
              <div
                key={reg.id}
                className="gather-card"
                style={{
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--white)'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span className="badge badge-neutral">{reg.ticketTierName}</span>
                    <span className={`badge ${reg.checkInStatus === 'CHECKED_IN' ? 'badge-lime' : 'badge-neutral'}`}>
                      {reg.checkInStatus === 'CHECKED_IN' ? 'Checked In' : 'Confirmed'}
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>
                    {reg.eventTitle}
                  </h3>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Calendar size={14} /> {reg.eventDate}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Clock size={14} /> Pass Token: {reg.qrCodeToken}
                    </div>
                  </div>
                </div>

                <a
                  href={`/tickets/${reg.ticketId}`}
                  className="btn btn-accent"
                  style={{ width: '100%' }}
                >
                  <QrCode size={16} /> View Digital QR Ticket
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Live Hackathons Section */}
        <div>
          <div className="eyebrow" style={{ marginBottom: '8px' }}>COMPETITIONS</div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '20px' }}>
            Active Hackathon Challenges
          </h2>

          <div className="grid-cards">
            {hackathons.map((h) => (
              <div key={h.id} className="gather-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <span className="badge badge-lime">{h.prizePool}</span>
                  <span className="badge badge-live">Live Now</span>
                </div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px' }}>
                  {h.title}
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                  {h.tagline}
                </p>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <a href={`/hackathons/${h.id}/submit`} className="btn btn-primary btn-sm">
                    Submit Project
                  </a>
                  <a href={`/hackathons/${h.id}/leaderboard`} className="btn btn-secondary btn-sm">
                    Leaderboard
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
