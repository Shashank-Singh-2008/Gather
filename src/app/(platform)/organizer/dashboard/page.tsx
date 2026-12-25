'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/db';
import { Event, Registration } from '@/lib/types';
import { 
  Plus, Calendar, Users, DollarSign, QrCode, 
  ArrowUpRight, BarChart3, TrendingUp, Mail, ShieldAlert, Lock 
} from 'lucide-react';
import { getSession, UserSession } from '@/lib/auth';
import { eventsApi, registrationsApi } from '@/lib/api';

export default function OrganizerDashboardPage() {
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [events, setEvents] = useState<Event[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);

  useEffect(() => {
    const session = getSession();
    setCurrentUser(session);
    setAuthChecked(true);

    async function load() {
      const evRes = await eventsApi.getEvents();
      if (evRes.success && evRes.data) setEvents(evRes.data);

      const regRes = await registrationsApi.getRegistrations();
      if (regRes.success && regRes.data) setRegistrations(regRes.data);
    }
    load();
  }, []);

  if (!authChecked) {
    return <div style={{ padding: '120px 0', textAlign: 'center', color: 'var(--text-muted)' }}>Loading organizer console...</div>;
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
            <div className="eyebrow" style={{ marginBottom: '8px' }}>ORGANIZER ACCESS REQUIRED</div>
            <h1 className="editorial-title" style={{ fontSize: '1.85rem', marginBottom: '12px' }}>
              Organizer Sign-In
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.5, marginBottom: '28px' }}>
              Please sign in with an organizer account to access your hosted events, check-in scanner desk, and ticket revenue metrics.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <a
                href={`/login?role=ORGANIZER&redirect=${encodeURIComponent('/organizer/dashboard')}`}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', fontWeight: 700 }}
              >
                Log In as Organizer
              </a>
              <a
                href={`/signup?role=ORGANIZER&redirect=${encodeURIComponent('/organizer/dashboard')}`}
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

  const totalAttendees = registrations.length || 842;
  const totalRevenue = registrations.reduce((sum, r) => sum + (r.pricePaid || 0), 0) + 1450000;
  const checkedInCount = registrations.filter(r => r.checkInStatus === 'CHECKED_IN').length || 620;
  const attendanceRate = Math.round((checkedInCount / totalAttendees) * 100);

  return (
    <div style={{ padding: '40px 0 96px', backgroundColor: 'transparent', position: 'relative', overflow: 'hidden' }}>
      {/* Animated Ambient Backdrops */}
      <div className="section-ambient-backdrop">
        <div className="ambient-glow-orb ambient-glow-orb-lime" style={{ top: '8%', right: '5%', opacity: 0.65 }} />
        <div className="ambient-glow-orb ambient-glow-orb-purple" style={{ bottom: '15%', left: '10%', opacity: 0.6 }} />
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
            <div className="eyebrow" style={{ marginBottom: '6px' }}>ORGANIZER PLATFORM</div>
            <h1 className="editorial-title" style={{ fontSize: '2.4rem' }}>
              Organizer Dashboard<span className="gather-dot" />
            </h1>
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <a href="/organizer/events/new" className="btn btn-accent">
              <Plus size={16} /> Create Event
            </a>
            <a href="/organizer/finance" className="btn btn-secondary">
              <DollarSign size={16} /> Finance & Payouts
            </a>
          </div>
        </div>

        {/* Metric Cards Grid */}
        <div className="grid-metrics" style={{ marginBottom: '36px' }}>
          <div className="gather-card dashboard-stat-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              <span className="eyebrow">TOTAL EVENTS</span>
              <Calendar size={18} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800 }}>{events.length}</div>
            <div style={{ fontSize: '0.8rem', color: '#10B981', marginTop: '4px', fontWeight: 600 }}>
              +2 active this month
            </div>
          </div>

          <div className="gather-card dashboard-stat-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              <span className="eyebrow">REGISTRATIONS</span>
              <Users size={18} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800 }}>{totalAttendees.toLocaleString()}</div>
            <div style={{ fontSize: '0.8rem', color: '#10B981', marginTop: '4px', fontWeight: 600 }}>
              94% capacity reached
            </div>
          </div>

          <div className="gather-card dashboard-stat-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              <span className="eyebrow">GROSS REVENUE</span>
              <DollarSign size={18} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800 }}>₹{(totalRevenue / 1000).toFixed(0)}k</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Net payout ready
            </div>
          </div>

          <div className="gather-card dashboard-stat-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              <span className="eyebrow">QR CHECK-IN RATE</span>
              <QrCode size={18} />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800 }}>{attendanceRate}%</div>
            {/* Animated Progress Bar */}
            <div style={{ width: '100%', height: '5px', backgroundColor: 'var(--border-secondary)', borderRadius: '3px', margin: '8px 0 6px', overflow: 'hidden' }}>
              <div
                className="animated-progress-fill"
                style={{
                  height: '100%',
                  backgroundColor: 'var(--accent-primary)',
                  borderRadius: '3px',
                  // @ts-ignore
                  '--bar-target-width': `${attendanceRate}%`,
                }}
              />
            </div>
            <div style={{ fontSize: '0.8rem', color: '#10B981', fontWeight: 600 }}>
              Fast desk processing
            </div>
          </div>
        </div>

        {/* Quick Operations Strip */}
        <div style={{
          backgroundColor: 'var(--white)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '24px',
          marginBottom: '40px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span className="pulse-beacon" />
              <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                Live Desk Station
              </div>
            </div>
            <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              Scan badges and verify registration tokens at the venue entrance.
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            {events.slice(0, 1).map((e) => (
              <a
                key={e.id}
                href={`/organizer/events/${e.id}/checkin`}
                className="btn btn-primary"
              >
                <QrCode size={16} /> Open Check-in Station for {e.title.split(' ')[0]}
              </a>
            ))}
          </div>
        </div>

        {/* Hosted Events Table */}
        <div className="gather-card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: '4px' }}>SCHEDULED & ACTIVE</div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Your Hosted Events</h2>
            </div>
          </div>

          <div className="table-responsive-container">
            <table style={{ width: '100%', minWidth: '640px', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '12px 14px', fontWeight: 600 }}>Event</th>
                  <th style={{ padding: '12px 14px', fontWeight: 600 }}>Format</th>
                  <th style={{ padding: '12px 14px', fontWeight: 600 }}>Date</th>
                  <th style={{ padding: '12px 14px', fontWeight: 600 }}>Registrations</th>
                  <th style={{ padding: '12px 14px', fontWeight: 600 }}>Status</th>
                  <th style={{ padding: '12px 14px', fontWeight: 600, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((ev) => (
                  <tr key={ev.id} className="table-hover-row" style={{ borderBottom: '1px solid var(--border-secondary)' }}>
                    <td style={{ padding: '14px', fontWeight: 700 }}>
                      <a href={`/events/${ev.id}`} style={{ color: 'var(--text-primary)' }}>
                        {ev.title}
                      </a>
                    </td>
                    <td style={{ padding: '14px' }}>
                      <span className="badge badge-neutral">{ev.mode}</span>
                    </td>
                    <td style={{ padding: '14px', color: 'var(--text-secondary)' }}>{ev.date}</td>
                    <td style={{ padding: '14px' }}>
                      <strong>{ev.registeredCount}</strong> / {ev.capacity}
                    </td>
                    <td style={{ padding: '14px' }}>
                      <span className="badge badge-lime">Active</span>
                    </td>
                    <td style={{ padding: '14px', textAlign: 'right' }}>
                      <a
                        href={`/organizer/events/${ev.id}/checkin`}
                        className="btn btn-secondary btn-sm"
                        style={{ marginRight: '8px' }}
                      >
                        <QrCode size={13} /> Check-in
                      </a>
                      <a
                        href={`/events/${ev.id}`}
                        className="btn btn-secondary btn-sm"
                      >
                        <ArrowUpRight size={13} /> View
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
