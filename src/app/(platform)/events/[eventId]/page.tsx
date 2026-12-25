'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Event, TicketTier } from '@/lib/types';
import {
  Calendar, Clock, MapPin, Share2, Bookmark, Check,
  Users, ArrowRight, ShieldCheck, Ticket, AlertCircle, Lock
} from 'lucide-react';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { eventsApi, registrationsApi } from '@/lib/api';

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params.eventId as string;

  const initialEvent = typeof window !== 'undefined' ? (db.getEventById(eventId) || null) : null;
  const [event, setEvent] = useState<Event | null>(initialEvent);
  const [loading, setLoading] = useState(!initialEvent);
  const [selectedTier, setSelectedTier] = useState<TicketTier | null>(initialEvent?.ticketTiers?.[0] || null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [registrationModalOpen, setRegistrationModalOpen] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; role: string } | null>(null);
  const [attendeeName, setAttendeeName] = useState('');
  const [attendeeEmail, setAttendeeEmail] = useState('');
  const [regError, setRegError] = useState('');

  useEffect(() => {
    const session = getSession();
    setCurrentUser(session);
    if (session) {
      setAttendeeName(session.name);
      setAttendeeEmail(session.email);
    }

    async function loadEvent() {
      try {
        const res = await eventsApi.getEventById(eventId);
        if (res.success && res.data) {
          setEvent(res.data);
          if (res.data.ticketTiers?.length > 0) {
            setSelectedTier(res.data.ticketTiers[0]);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadEvent();
  }, [eventId]);

  const handleRegister = async () => {
    if (!currentUser) {
      router.push(`/login?redirect=${encodeURIComponent(`/events/${eventId}`)}`);
      return;
    }
    if (!event || !selectedTier) return;

    if (selectedTier.price > 0) {
      router.push(
        `/checkout?eventId=${encodeURIComponent(event.id)}&tierId=${encodeURIComponent(selectedTier.id)}`
      );
      return;
    }

    setIsRegistering(true);
    setRegError('');

    try {
      const res = await registrationsApi.register({
        eventId: event.id,
        ticketTierId: selectedTier.id,
        userName: attendeeName,
        userEmail: attendeeEmail,
        price: selectedTier.price,
      });

      if (res.success && res.data?.ticketId) {
        // Direct to digital ticket!
        router.push(`/tickets/${res.data.ticketId}`);
      } else {
        setRegError(res.message || 'Failed to complete registration');
      }
    } catch (e: any) {
      setRegError(e.message || 'Error communicating with registration server');
    } finally {
      setIsRegistering(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '120px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
        Loading event details...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '16px' }}>Event Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>The event you requested could not be located.</p>
        <a href="/events" className="btn btn-primary">Return to Events</a>
      </div>
    );
  }

  return (
    <div style={{ paddingBottom: '96px' }}>
      {/* Event Banner */}
      <div style={{
        width: '100%',
        height: '340px',
        position: 'relative',
        backgroundColor: 'var(--dark-bg)',
        overflow: 'hidden'
      }}>
        <img
          src={event.bannerImage}
          alt={event.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.65 }}
        />
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '140px',
          background: 'linear-gradient(to top, var(--bg-primary), transparent)'
        }} />
      </div>

      <div className="container" style={{ marginTop: '-60px', position: 'relative', zIndex: 10 }}>
        {/* Main Grid: Details (Left) + Registration Panel (Right) */}
        <div className="grid-split-details">
          {/* Left Column: Event Specs */}
          <div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '14px' }}>
              <span className="badge badge-neutral">{event.category}</span>
              <span className={`badge ${event.mode === 'ONLINE' ? 'badge-lime' : 'badge-neutral'}`}>
                {event.mode === 'IN_PERSON' ? 'In-Person' : event.mode === 'ONLINE' ? 'Online' : 'Hybrid'}
              </span>
              <span className="badge badge-neutral" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Users size={12} /> {event.registeredCount} / {event.capacity} Registered
              </span>
            </div>

            <h1 className="editorial-title" style={{
              fontSize: 'clamp(2.2rem, 4vw, 3.2rem)',
              color: 'var(--text-primary)',
              lineHeight: 1.15,
              marginBottom: '16px'
            }}>
              {event.title}
            </h1>

            <p style={{
              fontSize: '1.2rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.5,
              marginBottom: '28px'
            }}>
              {event.tagline}
            </p>

            {/* Organizer bar */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '14px',
              padding: '16px 20px',
              backgroundColor: 'var(--white)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-lg)',
              marginBottom: '36px'
            }}>
              <img
                src={event.organizerAvatar}
                alt={event.organizerName}
                style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover' }}
              />
              <div style={{ flex: '1 1 200px' }}>
                <div style={{ fontSize: '0.95rem', fontWeight: 700 }}>Hosted by {event.organizerName}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Verified Community Host on Gather</div>
              </div>
              <button
                onClick={() => setIsBookmarked(!isBookmarked)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 14px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border)',
                  backgroundColor: isBookmarked ? 'var(--accent-primary)' : 'var(--white)',
                  color: 'var(--text-primary)',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                <Bookmark size={14} /> {isBookmarked ? 'Saved' : 'Save Event'}
              </button>
            </div>

            {/* Description */}
            <div style={{ marginBottom: '40px' }}>
              <div className="eyebrow" style={{ marginBottom: '12px' }}>OVERVIEW</div>
              <div style={{
                fontSize: '1.05rem',
                color: 'var(--text-primary)',
                lineHeight: 1.7,
                whiteSpace: 'pre-line'
              }}>
                {event.description}
              </div>
            </div>

            {/* Agenda */}
            {event.agenda.length > 0 && (
              <div style={{ marginBottom: '40px' }}>
                <div className="eyebrow" style={{ marginBottom: '16px' }}>EVENT AGENDA</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  {event.agenda.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        padding: '18px 20px',
                        backgroundColor: 'var(--white)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)',
                        display: 'flex',
                        gap: '20px'
                      }}
                    >
                      <div style={{
                        fontSize: '0.9rem',
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                        minWidth: '85px'
                      }}>
                        {item.time}
                      </div>
                      <div>
                        <div style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '4px' }}>{item.title}</div>
                        <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{item.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Speakers */}
            {event.speakers.length > 0 && (
              <div style={{ marginBottom: '40px' }}>
                <div className="eyebrow" style={{ marginBottom: '16px' }}>FEATURED SPEAKERS</div>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))',
                  gap: '16px'
                }}>
                  {event.speakers.map((spk) => (
                    <div
                      key={spk.id}
                      style={{
                        padding: '16px',
                        backgroundColor: 'var(--white)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)',
                        display: 'flex',
                        gap: '14px',
                        alignItems: 'center'
                      }}
                    >
                      <img
                        src={spk.avatar}
                        alt={spk.name}
                        style={{ width: '50px', height: '50px', borderRadius: 'var(--radius-md)', objectFit: 'cover' }}
                      />
                      <div>
                        <div style={{ fontSize: '0.95rem', fontWeight: 700 }}>{spk.name}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{spk.role}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{spk.company}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Venue & Location */}
            <div style={{ marginBottom: '40px' }}>
              <div className="eyebrow" style={{ marginBottom: '12px' }}>VENUE & ACCESS</div>
              <div style={{
                padding: '20px',
                backgroundColor: 'var(--white)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)'
              }}>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '6px' }}>
                  {event.venueName}
                </div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                  {event.address}
                </div>
                <div style={{
                  padding: '12px 16px',
                  backgroundColor: 'var(--bg-primary)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.85rem',
                  color: 'var(--text-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <ShieldCheck size={16} color="var(--accent-primary)" />
                  QR verification required at security gates. Badge pickup begins 45 minutes prior.
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Ticket Card & RSVP Sticky Panel */}
          <div style={{ position: 'sticky', top: '92px' }}>
            <div className="gather-card" style={{ padding: '28px' }}>
              <div className="eyebrow" style={{ marginBottom: '12px' }}>EVENT ACCESS</div>

              {/* Date & Time Highlights */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
                  <Calendar size={18} color="var(--text-primary)" />
                  <div>
                    <div style={{ fontWeight: 700 }}>{event.date}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Add to calendar on RSVP</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
                  <Clock size={18} color="var(--text-primary)" />
                  <div>
                    <div style={{ fontWeight: 700 }}>{event.time}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Doors open 45m early</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.9rem' }}>
                  <MapPin size={18} color="var(--text-primary)" />
                  <div>
                    <div style={{ fontWeight: 700 }}>{event.venueName}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{event.location}</div>
                  </div>
                </div>
              </div>

              {/* Ticket Tiers Selector */}
              <div style={{ marginBottom: '24px' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '10px' }}>Select Ticket Tier</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {event.ticketTiers.map((tier) => {
                    const isSelected = selectedTier?.id === tier.id;
                    return (
                      <div
                        key={tier.id}
                        onClick={() => setSelectedTier(tier)}
                        style={{
                          padding: '14px',
                          borderRadius: 'var(--radius-md)',
                          border: isSelected ? '2px solid var(--text-primary)' : '1px solid var(--border)',
                          backgroundColor: isSelected ? 'var(--bg-primary)' : 'var(--white)',
                          cursor: 'pointer',
                          transition: 'all 0.15s'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                          <span style={{ fontSize: '0.92rem', fontWeight: 700 }}>{tier.name}</span>
                          <span style={{ fontSize: '0.95rem', fontWeight: 800 }}>
                            {tier.price === 0 ? 'Free' : `₹${tier.price.toLocaleString()}`}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          {tier.description}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Case 1: USER NOT LOGGED IN -> Show Authentication Gate */}
              {!currentUser ? (
                <div style={{
                  padding: '22px 18px',
                  backgroundColor: 'var(--bg-primary)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)',
                  textAlign: 'center',
                  marginBottom: '16px'
                }}>
                  <div style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--white)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 12px',
                    color: 'var(--text-primary)'
                  }}>
                    <Lock size={18} />
                  </div>
                  <div style={{ fontSize: '0.98rem', fontWeight: 800, marginBottom: '6px' }}>
                    Login Required to Join
                  </div>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.45 }}>
                    Sign in or create a Gather account to claim your ticket and receive your verified QR pass.
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <a
                      href={`/login?redirect=${encodeURIComponent(`/events/${event.id}`)}`}
                      className="btn btn-primary"
                      style={{ width: '100%', fontWeight: 700, padding: '10px' }}
                    >
                      Log In to Register
                    </a>
                    <a
                      href={`/signup?redirect=${encodeURIComponent(`/events/${event.id}`)}`}
                      className="btn btn-secondary"
                      style={{ width: '100%', fontWeight: 600, padding: '10px' }}
                    >
                      Sign Up First
                    </a>
                  </div>
                </div>
              ) : (
                /* Case 2: USER IS AUTHENTICATED -> Show Verified Profile & RSVP Trigger */
                <>
                  {/* Verified Attendee Badge */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    backgroundColor: 'var(--bg-primary)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)',
                    marginBottom: '18px'
                  }}>
                    <div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
                        REGISTERING AS
                      </div>
                      <div style={{ fontSize: '0.88rem', fontWeight: 700 }}>
                        {attendeeName || currentUser.name}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {attendeeEmail || currentUser.email}
                      </div>
                    </div>
                    <span className="badge badge-lime" style={{ fontSize: '0.68rem' }}>
                      VERIFIED
                    </span>
                  </div>

                  {regError && (
                    <div style={{
                      padding: '10px 14px',
                      backgroundColor: 'var(--danger-light)',
                      color: 'var(--danger)',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.82rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      marginBottom: '16px'
                    }}>
                      <AlertCircle size={15} /> {regError}
                    </div>
                  )}

                  {/* Register Button */}
                  <button
                    onClick={handleRegister}
                    disabled={isRegistering}
                    className="btn btn-accent btn-lg"
                    style={{ width: '100%', marginBottom: '12px' }}
                  >
                    {isRegistering ? 'Generating QR Ticket...' : (
                      <>
                        <Ticket size={18} />
                        {selectedTier?.price === 0 ? 'RSVP for Free' : `Proceed to Pay (₹${selectedTier?.price})`}
                      </>
                    )}
                  </button>
                </>
              )}

              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                Instant scannable QR ticket issued upon confirmation.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
