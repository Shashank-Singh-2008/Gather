'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Event, Registration } from '@/lib/types';
import {
  CheckCircle2, XCircle, AlertCircle,
  ArrowLeft, Camera, ShieldCheck, Lock
} from 'lucide-react';
import { eventsApi, registrationsApi } from '@/lib/api';
import { getSession, UserSession } from '@/lib/auth';

export default function EventCheckInPage() {
  const params = useParams();
  const eventId = params.id as string;

  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [event, setEvent] = useState<Event | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [inputToken, setInputToken] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'warning' | null; text: string; attendee?: Registration }>({
    type: null,
    text: ''
  });
  const [isVerifying, setIsVerifying] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);

  useEffect(() => {
    const session = getSession();
    setCurrentUser(session);
    setAuthChecked(true);

    async function loadData() {
      try {
        const evRes = await eventsApi.getEventById(eventId);
        if (evRes.success && evRes.data) setEvent(evRes.data);

        const regRes = await registrationsApi.getRegistrations();
        if (regRes.success && regRes.data) {
          const list = Array.isArray(regRes.data) ? regRes.data : [];
          setRegistrations(list.filter((r: Registration) => r.eventId === eventId));
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadData();
  }, [eventId]);

  const handleCheckIn = async (tokenToTest?: string) => {
    const token = tokenToTest || inputToken.trim();
    if (!token) return;

    setIsVerifying(true);
    try {
      const data = await registrationsApi.checkInTicket(token);
      if (data.success) {
        setStatusMessage({
          type: 'success',
          text: data.message,
          attendee: data.registration
        });
        if (data.registration) {
          const updated = data.registration;
          setRegistrations(prev => prev.map(r => r.id === updated.id ? updated : r));
        }
        setInputToken('');
      } else {
        setStatusMessage({
          type: data.registration ? 'warning' : 'error',
          text: data.message || 'Check-in failed.',
          attendee: data.registration
        });
      }
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: err.message || 'Server error occurred during verification'
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const checkedInCount = registrations.filter(r => r.checkInStatus === 'CHECKED_IN').length;
  const totalCount = registrations.length || 1;
  const attendanceRate = Math.round((checkedInCount / totalCount) * 100);

  if (!authChecked) {
    return <div style={{ padding: '120px 0', textAlign: 'center', color: 'var(--text-muted)' }}>Verifying organizer access...</div>;
  }

  if (!currentUser) {
    const checkinPath = `/organizer/events/${eventId}/checkin`;
    return (
      <div style={{ padding: '80px 0 120px', backgroundColor: 'var(--bg-primary)' }}>
        <div className="container" style={{ maxWidth: '520px' }}>
          <div className="gather-card" style={{ padding: '48px 36px', textAlign: 'center' }}>
            <div style={{
              width: '60px', height: '60px', borderRadius: '50%',
              backgroundColor: 'var(--bg-primary)', border: '1px solid var(--border)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px', color: 'var(--text-primary)'
            }}>
              <Lock size={26} />
            </div>
            <div className="eyebrow" style={{ marginBottom: '8px' }}>ORGANIZER ACCESS REQUIRED</div>
            <h1 className="editorial-title" style={{ fontSize: '1.85rem', marginBottom: '12px' }}>
              Sign In for Check-In Station
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.5, marginBottom: '28px' }}>
              Attendee verification and QR pass scanning are restricted to authenticated event organizers.
            </p>
            <a
              href={`/login?role=ORGANIZER&redirect=${encodeURIComponent(checkinPath)}`}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', fontWeight: 700 }}
            >
              Log In as Organizer
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0 96px', backgroundColor: 'var(--bg-primary)' }}>
      <div className="container" style={{ maxWidth: '960px' }}>
        {/* Navigation & Header */}
        <div style={{ marginBottom: '24px' }}>
          <a href="/organizer/dashboard" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.85rem',
            fontWeight: 600,
            color: 'var(--text-secondary)'
          }}>
            <ArrowLeft size={16} /> Organizer Dashboard
          </a>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '32px',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <div className="eyebrow" style={{ marginBottom: '6px' }}>CHECK-IN DESK STATION</div>
            <h1 className="editorial-title" style={{ fontSize: '2.2rem' }}>
              QR Scanner & Verification<span className="gather-dot" />
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
              {event?.title || 'Global AI Builders Summit 2026'}
            </p>
          </div>

          {/* Quick Stats Pill */}
          <div style={{
            display: 'flex',
            gap: '20px',
            backgroundColor: 'var(--white)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            padding: '12px 24px',
            boxShadow: 'var(--shadow-subtle)'
          }}>
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>CHECKED IN</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                {checkedInCount} / {registrations.length}
              </div>
            </div>
            <div style={{ borderLeft: '1px solid var(--border-secondary)', paddingLeft: '20px' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>RATE</div>
              <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent-primary)', backgroundColor: 'var(--dark)', padding: '0 8px', borderRadius: '4px' }}>
                {attendanceRate}%
              </div>
            </div>
          </div>
        </div>

        {/* Scanner Panel */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
          gap: '24px',
          marginBottom: '36px'
        }}>
          {/* Left: Input & Camera Scanner */}
          <div className="gather-card" style={{ padding: 'clamp(18px, 4vw, 28px)' }}>
            <div className="eyebrow" style={{ marginBottom: '12px' }}>SCANNER INTERFACE</div>

            {/* Simulated Camera Window */}
            <div style={{
              width: '100%',
              height: '220px',
              backgroundColor: 'var(--dark-bg)',
              borderRadius: 'var(--radius-md)',
              border: '2px dashed #3D3F35',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--pure-white)',
              position: 'relative',
              overflow: 'hidden',
              marginBottom: '20px'
            }}>
              {cameraActive ? (
                <div style={{ textAlign: 'center' }}>
                  <div style={{
                    width: '140px',
                    height: '140px',
                    border: '2px solid var(--accent-primary)',
                    borderRadius: '8px',
                    margin: '0 auto 12px',
                    position: 'relative'
                  }}>
                    <div style={{
                      position: 'absolute',
                      top: '50%',
                      left: 0,
                      right: 0,
                      height: '2px',
                      backgroundColor: 'var(--accent-primary)',
                      animation: 'scanLine 2s infinite ease-in-out'
                    }} />
                  </div>
                  <div style={{ fontSize: '0.8rem', color: '#AAAAAA' }}>Camera Active • Aim at Ticket QR Code</div>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <Camera size={36} color="var(--accent-primary)" style={{ marginBottom: '12px' }} />
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--pure-white)' }}>Optical Scanner Standby</div>
                  <button
                    onClick={() => setCameraActive(true)}
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: '12px' }}
                  >
                    Activate Camera Stream
                  </button>
                </div>
              )}
            </div>

            {/* Manual Entry Form */}
            <div>
              <label className="form-label">Or Enter Ticket ID / QR Token</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. GATH-TKT-AI-994827"
                  value={inputToken}
                  onChange={(e) => setInputToken(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleCheckIn()}
                />
                <button
                  onClick={() => handleCheckIn()}
                  disabled={isVerifying}
                  className="btn btn-primary"
                >
                  Verify
                </button>
              </div>
            </div>

            {/* Demo Quick Test Buttons */}
            <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-secondary)' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
                DEMO QUICK TEST CODES:
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {registrations.slice(0, 3).map((r) => (
                  <button
                    key={r.id}
                    onClick={() => handleCheckIn(r.qrCodeToken)}
                    className="demo-test-token-btn"
                    title={`Click to quick-test with ${r.qrCodeToken}`}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border)',
                      backgroundColor: 'var(--bg-secondary)',
                      color: 'var(--text-primary)',
                      fontSize: '0.78rem',
                      fontFamily: 'monospace',
                      fontWeight: 600,
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {r.qrCodeToken}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Real-time Verification Feedback */}
          <div className="gather-card" style={{ padding: 'clamp(18px, 4vw, 28px)', display: 'flex', flexDirection: 'column' }}>
            <div className="eyebrow" style={{ marginBottom: '12px' }}>STATUS & PASS RESULT</div>

            {statusMessage.type ? (
              <div style={{
                padding: '20px',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: statusMessage.type === 'success' ? 'var(--success-light)' : statusMessage.type === 'warning' ? '#FFF8E1' : 'var(--danger-light)',
                color: statusMessage.type === 'success' ? 'var(--success)' : statusMessage.type === 'warning' ? '#B78103' : 'var(--danger)',
                border: '1px solid',
                borderColor: statusMessage.type === 'success' ? '#C8E6C9' : statusMessage.type === 'warning' ? '#FFE082' : '#FFCDD2',
                marginBottom: '20px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 700, fontSize: '1.05rem', marginBottom: '8px' }}>
                  {statusMessage.type === 'success' ? <CheckCircle2 size={22} /> : statusMessage.type === 'warning' ? <AlertCircle size={22} /> : <XCircle size={22} />}
                  <span>{statusMessage.text}</span>
                </div>

                {statusMessage.attendee && (
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-primary)', marginTop: '8px', lineHeight: 1.5 }}>
                    <div><strong>Attendee:</strong> {statusMessage.attendee.userName}</div>
                    <div><strong>Tier:</strong> {statusMessage.attendee.ticketTierName}</div>
                    <div><strong>Status:</strong> {statusMessage.attendee.checkInStatus} ({statusMessage.attendee.checkInTime || 'Just now'})</div>
                  </div>
                )}
              </div>
            ) : (
              <div style={{
                padding: '40px 20px',
                textAlign: 'center',
                color: 'var(--text-muted)',
                backgroundColor: 'var(--bg-primary)',
                borderRadius: 'var(--radius-md)',
                marginBottom: '20px',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <ShieldCheck size={36} color="var(--text-muted)" style={{ marginBottom: '10px' }} />
                <div>Scan a ticket QR or enter a code to verify admittance.</div>
              </div>
            )}

            {/* Recent Check-ins Log */}
            <div>
              <div className="eyebrow" style={{ marginBottom: '10px' }}>RECENT CHECK-IN FEED</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {registrations.filter(r => r.checkInStatus === 'CHECKED_IN').slice(0, 4).map((r) => (
                  <div
                    key={r.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 12px',
                      backgroundColor: 'var(--bg-primary)',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.82rem'
                    }}
                  >
                    <div>
                      <span style={{ fontWeight: 700 }}>{r.userName}</span>
                      <span style={{ color: 'var(--text-muted)', marginLeft: '6px' }}>({r.ticketTierName})</span>
                    </div>
                    <span className="badge badge-lime" style={{ fontSize: '0.7rem' }}>
                      {r.checkInTime || 'Checked in'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
