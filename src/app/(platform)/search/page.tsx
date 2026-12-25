'use client';

import React, { useState } from 'react';
import { db } from '@/lib/db';
import EventCard from '@/components/cards/EventCard';
import HackathonCard from '@/components/cards/HackathonCard';
import { Search, Sparkles } from 'lucide-react';

export default function GlobalSearchPage() {
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'EVENTS' | 'HACKATHONS'>('ALL');

  const events = db.getEvents();
  const hackathons = db.getHackathons();

  const q = query.toLowerCase();

  const filteredEvents = events.filter(e => 
    !q || e.title.toLowerCase().includes(q) || e.tagline.toLowerCase().includes(q) || e.tags.some(t => t.toLowerCase().includes(q))
  );

  const filteredHackathons = hackathons.filter(h =>
    !q || h.title.toLowerCase().includes(q) || h.tagline.toLowerCase().includes(q)
  );

  const showEvents = filterType === 'ALL' || filterType === 'EVENTS';
  const showHackathons = filterType === 'ALL' || filterType === 'HACKATHONS';

  return (
    <div style={{ padding: '48px 0 96px', backgroundColor: 'var(--bg-primary)' }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div className="eyebrow" style={{ marginBottom: '6px' }}>CROSS-PLATFORM DIRECTORY</div>
          <h1 className="editorial-title" style={{ fontSize: '2.4rem' }}>
            Global Search<span className="gather-dot" />
          </h1>
        </div>

        {/* Search Input Bar */}
        <div style={{
          backgroundColor: 'var(--white)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '16px 20px',
          marginBottom: '32px',
          boxShadow: 'var(--shadow-subtle)',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Search size={22} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search by keywords, technologies (e.g. AI, Rust, React, Systems)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                width: '100%',
                border: 'none',
                outline: 'none',
                backgroundColor: 'transparent',
                fontSize: '1.05rem',
                color: 'var(--text-primary)'
              }}
              autoFocus
            />
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {(['ALL', 'EVENTS', 'HACKATHONS'] as const).map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-pill)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  border: '1px solid',
                  borderColor: filterType === type ? 'var(--text-primary)' : 'var(--border)',
                  backgroundColor: filterType === type ? 'var(--text-primary)' : 'var(--bg-primary)',
                  color: filterType === type ? 'var(--btn-primary-text)' : 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                {type === 'ALL' ? 'All Results' : type.charAt(0) + type.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Results Sections */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '48px' }}>
          {showEvents && filteredEvents.length > 0 && (
            <div>
              <div className="eyebrow" style={{ marginBottom: '14px' }}>
                EVENTS ({filteredEvents.length})
              </div>
              <div className="grid-cards">
                {filteredEvents.map(e => <EventCard key={e.id} event={e} />)}
              </div>
            </div>
          )}

          {showHackathons && filteredHackathons.length > 0 && (
            <div>
              <div className="eyebrow" style={{ marginBottom: '14px' }}>
                HACKATHONS ({filteredHackathons.length})
              </div>
              <div className="grid-cards">
                {filteredHackathons.map(h => <HackathonCard key={h.id} hackathon={h} />)}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
