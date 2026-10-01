import React from 'react';
import { Hackathon } from '@/lib/types';
import { Trophy, Users, Clock, ArrowUpRight, Flame } from 'lucide-react';

interface HackathonCardProps {
  hackathon: Hackathon;
}

export default function HackathonCard({ hackathon }: HackathonCardProps) {
  return (
    <div className="gather-card" style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      position: 'relative'
    }}>
      {/* Top Banner / Badges */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '8px',
        marginBottom: '14px'
      }}>
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="badge badge-lime" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Trophy size={13} className="card-badge-icon" /> {hackathon.prizePool}
          </span>
          {hackathon.status === 'LIVE' ? (
            <span className="badge badge-live" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Flame size={13} className="card-badge-icon" /> LIVE NOW
            </span>
          ) : (
            <span className="badge badge-neutral">{hackathon.status}</span>
          )}
        </div>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginLeft: 'auto' }}>
          {hackathon.mode}
        </span>
      </div>

      {/* Title */}
      <a href={`/hackathons/${hackathon.id}`}>
        <h3 className="card-title" style={{
          fontSize: 'clamp(1.1rem, 2.5vw, 1.35rem)',
          fontWeight: 700,
          letterSpacing: '-0.02em',
          lineHeight: 1.3,
          marginBottom: '8px',
          color: 'var(--text-primary)'
        }}>
          {hackathon.title}
        </h3>
      </a>

      {/* Tagline */}
      <p className="card-tagline" style={{
        fontSize: 'clamp(0.82rem, 1.8vw, 0.92rem)',
        color: 'var(--text-secondary)',
        lineHeight: 1.5,
        marginBottom: '16px',
        flex: 1
      }}>
        {hackathon.tagline}
      </p>

      {/* Tracks chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '18px' }}>
        {hackathon.tracks.map((t) => (
          <span
            key={t.id}
            style={{
              fontSize: '0.72rem',
              fontWeight: 600,
              padding: '3px 8px',
              backgroundColor: 'var(--bg-primary)',
              border: '1px solid var(--border-secondary)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-secondary)'
            }}
          >
            {t.title.split('&')[0]}
          </span>
        ))}
      </div>

      {/* Timeline & Teams info */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '8px',
        paddingTop: '14px',
        borderTop: '1px solid var(--border-secondary)',
        fontSize: '0.82rem',
        color: 'var(--text-secondary)',
        marginBottom: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Clock size={14} className="card-meta-icon" style={{ flexShrink: 0 }} />
          <span>Ends {hackathon.endDate}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginLeft: 'auto' }}>
          <Users size={14} className="card-meta-icon" style={{ flexShrink: 0 }} />
          <span>{hackathon.registeredTeamsCount} Teams</span>
        </div>
      </div>

      {/* Action CTA */}
      <div style={{ marginTop: 'auto' }}>
        <a
          href={`/hackathons/${hackathon.id}`}
          className="btn btn-primary card-action-btn"
          style={{ width: '100%', padding: '10px 0', fontSize: '0.88rem' }}
        >
          View Hackathon <ArrowUpRight size={15} className="card-btn-icon" />
        </a>
      </div>
    </div>
  );
}
