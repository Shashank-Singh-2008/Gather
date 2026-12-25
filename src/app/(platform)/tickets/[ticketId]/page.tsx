'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Registration } from '@/lib/types';
import QRCode from 'qrcode';
import { 
  Calendar, Clock, MapPin, Download, CheckCircle2, 
  Share2, ArrowLeft, ShieldCheck, Printer, AlertCircle 
} from 'lucide-react';

import { registrationsApi } from '@/lib/api';

export default function DigitalTicketPage() {
  const params = useParams();
  const ticketId = params.ticketId as string;

  const [registration, setRegistration] = useState<Registration | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTicket() {
      try {
        const res = await registrationsApi.getRegistrations(ticketId);
        if (res.success && res.data) {
          setRegistration(res.data);
          // Generate real QR code image
          const qrUrl = await QRCode.toDataURL(res.data.qrCodeToken, {
            width: 260,
            margin: 1,
            color: {
              dark: '#151515',
              light: '#FFFFFF'
            }
          });
          setQrCodeDataUrl(qrUrl);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadTicket();
  }, [ticketId]);

  const handlePrint = () => {
    window.print();
  };

  const handleAddToCalendar = () => {
    if (!registration) return;
    const title = encodeURIComponent(registration.eventTitle);
    const location = encodeURIComponent(registration.eventLocation);
    const details = encodeURIComponent(`Digital Ticket: ${registration.ticketId}\nToken: ${registration.qrCodeToken}`);
    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}`;
    window.open(googleCalendarUrl, '_blank');
  };

  if (loading) {
    return (
      <div style={{ padding: '120px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
        Loading digital ticket...
      </div>
    );
  }

  if (!registration) {
    return (
      <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '16px' }}>Ticket Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
          No valid ticket was found for ID #{ticketId}.
        </p>
        <a href="/events" className="btn btn-primary">Browse Events</a>
      </div>
    );
  }

  const isCheckedIn = registration.checkInStatus === 'CHECKED_IN';

  return (
    <div style={{ padding: '48px 0 96px', backgroundColor: 'var(--bg-primary)' }}>
      <div className="container" style={{ maxWidth: '640px' }}>
        {/* Back Link */}
        <div style={{ marginBottom: '24px' }}>
          <a href="/dashboard" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.85rem',
            fontWeight: 600,
            color: 'var(--text-secondary)'
          }}>
            <ArrowLeft size={16} /> Back to My Dashboard
          </a>
        </div>

        {/* Digital Ticket Card */}
        <div className="gather-card" style={{
          padding: '0',
          overflow: 'hidden',
          backgroundColor: 'var(--white)',
          boxShadow: 'var(--shadow-hover)'
        }}>
          {/* Ticket Header */}
          <div style={{
            padding: '20px clamp(18px, 4vw, 32px)',
            backgroundColor: 'var(--dark-bg)',
            color: 'var(--pure-white)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{
              fontSize: '1.2rem',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              color: 'var(--pure-white)',
              display: 'flex',
              alignItems: 'center'
            }}>
              gather<span className="gather-dot" />
            </div>

            <span className={`badge ${isCheckedIn ? 'badge-lime' : 'badge-dark'}`} style={{ fontSize: '0.78rem' }}>
              {isCheckedIn ? 'CHECKED-IN' : 'VALID ENTRY'}
            </span>
          </div>

          {/* Ticket Main Details */}
          <div style={{ padding: 'clamp(20px, 4vw, 32px)' }}>
            <div className="eyebrow" style={{ marginBottom: '8px' }}>
              {registration.ticketTierName.toUpperCase()}
            </div>

            <h1 style={{
              fontSize: 'clamp(1.35rem, 3.5vw, 1.7rem)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.25,
              marginBottom: '20px',
              wordBreak: 'break-word'
            }}>
              {registration.eventTitle}
            </h1>

            {/* Grid of metadata */}
            <div className="grid-form-2col" style={{
              paddingBottom: '24px',
              borderBottom: '1px solid var(--border-secondary)',
              marginBottom: '24px'
            }}>
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Attendee
                </div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, marginTop: '2px' }}>
                  {registration.userName}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', wordBreak: 'break-all' }}>
                  {registration.userEmail}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Date & Time
                </div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, marginTop: '2px' }}>
                  {registration.eventDate}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  Doors open 45m early
                </div>
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Venue Location
                </div>
                <div style={{ fontSize: '0.95rem', fontWeight: 700, marginTop: '2px' }}>
                  {registration.eventLocation}
                </div>
              </div>
            </div>

            {/* QR Code Section */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '24px',
              backgroundColor: 'var(--bg-primary)',
              borderRadius: 'var(--radius-lg)',
              border: '1px dashed var(--border)',
              marginBottom: '24px'
            }}>
              {qrCodeDataUrl ? (
                <img
                  src={qrCodeDataUrl}
                  alt="Scannable QR Code"
                  style={{
                    width: '180px',
                    height: '180px',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: '#FFFFFF',
                    padding: '8px',
                    boxShadow: 'var(--shadow-subtle)',
                    marginBottom: '14px'
                  }}
                />
              ) : (
                <div style={{ width: '180px', height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  Generating QR...
                </div>
              )}

              <div style={{
                fontFamily: 'monospace',
                fontSize: '0.95rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: 'var(--text-primary)',
                marginBottom: '4px'
              }}>
                {registration.qrCodeToken}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Present this code at the registration desk for instant check-in.
              </div>
            </div>

            {/* Check-in Notification Banner if already checked in */}
            {isCheckedIn && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 16px',
                backgroundColor: 'var(--success-light)',
                color: 'var(--success)',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.85rem',
                fontWeight: 600,
                marginBottom: '20px'
              }}>
                <CheckCircle2 size={16} />
                Checked in at {registration.checkInTime || 'the registration desk'}.
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                onClick={handlePrint}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                <Printer size={16} /> Print Ticket
              </button>
              <button
                onClick={handleAddToCalendar}
                className="btn btn-primary"
                style={{ flex: 1 }}
              >
                <Calendar size={16} /> Add to Calendar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
