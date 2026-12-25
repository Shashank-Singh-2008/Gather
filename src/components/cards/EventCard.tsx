import React from 'react';
import { Event } from '@/lib/types';
import { Calendar, MapPin, ArrowUpRight } from 'lucide-react';

interface EventCardProps {
  event: Event;
}

export default function EventCard({ event }: EventCardProps) {
  // Format price display
  const minPrice = Math.min(...event.ticketTiers.map(t => t.price));
  const priceDisplay = minPrice === 0 ? 'Free' : `₹${minPrice.toLocaleString()}`;

  return (
    <div className="gather-card" style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      position: 'relative'
    }}>
      {/* Category & Mode Badge */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '8px',
        marginBottom: '14px'
      }}>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
          <span className="badge badge-neutral">{event.category}</span>
          <span className={`badge ${event.mode === 'ONLINE' ? 'badge-lime' : 'badge-neutral'}`}>
            {event.mode === 'IN_PERSON' ? 'In Person' : event.mode === 'ONLINE' ? 'Online' : 'Hybrid'}
          </span>
        </div>
        <span className="card-price" style={{
          fontSize: '0.88rem',
          fontWeight: 700,
          color: 'var(--text-primary)',
          marginLeft: 'auto'
        }}>
          {priceDisplay}
        </span>
      </div>

      {/* Title */}
      <a href={`/events/${event.id}`}>
        <h3 className="card-title" style={{
          fontSize: 'clamp(1.1rem, 2.5vw, 1.35rem)',
          fontWeight: 700,
          letterSpacing: '-0.02em',
          lineHeight: 1.3,
          marginBottom: '8px',
          color: 'var(--text-primary)'
        }}>
          {event.title}
        </h3>
      </a>

      {/* Tagline */}
      <p className="card-tagline" style={{
        fontSize: 'clamp(0.82rem, 1.8vw, 0.92rem)',
        color: 'var(--text-secondary)',
        lineHeight: 1.5,
        marginBottom: '18px',
        flex: 1
      }}>
        {event.tagline}
      </p>

      {/* Meta details */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        paddingTop: '14px',
        borderTop: '1px solid var(--border-secondary)',
        marginBottom: '18px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          <Calendar size={15} className="card-meta-icon" color="var(--text-primary)" style={{ flexShrink: 0 }} />
          <span style={{ fontSize: 'inherit' }}>{event.date} • {event.time.split('-')[0]}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--text-secondary)', minWidth: 0 }}>
          <MapPin size={15} className="card-meta-icon" color="var(--text-primary)" style={{ flexShrink: 0 }} />
          <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0, fontSize: 'inherit' }}>
            {event.venueName || event.location}
          </span>
        </div>
      </div>

      {/* Footer bar */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '8px',
        marginTop: 'auto'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: '1 1 auto' }}>
          <img
            src={event.organizerAvatar}
            alt={event.organizerName}
            className="organizer-avatar-img"
            style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
          />
          <span style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {event.organizerName}
          </span>
        </div>

        <a
          href={`/events/${event.id}`}
          className="btn btn-secondary btn-sm card-action-btn"
          style={{ padding: '6px 12px', fontSize: '0.8rem', flexShrink: 0 }}
        >
          View Event <ArrowUpRight size={14} className="card-btn-icon" />
        </a>
      </div>
    </div>
  );
}
