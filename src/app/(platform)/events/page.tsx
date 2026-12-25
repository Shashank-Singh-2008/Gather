'use client';

import React, { useState, useEffect } from 'react';
import { Event } from '@/lib/types';
import EventCard from '@/components/cards/EventCard';
import { Search, Filter, Calendar, MapPin, SlidersHorizontal, Sparkles } from 'lucide-react';

import { db } from '@/lib/db';
import { eventsApi } from '@/lib/api';

export default function EventsExplorePage() {
  const [events, setEvents] = useState<Event[]>(() => db.getEvents());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedMode, setSelectedMode] = useState('All');
  const [sortBy, setSortBy] = useState<'date' | 'popular'>('date');
  const [loading, setLoading] = useState(false);

  const categories = ['All', 'Tech', 'AI', 'Open Source', 'Design', 'Web3', 'DevOps'];
  const modes = ['All', 'IN_PERSON', 'ONLINE', 'HYBRID'];

  useEffect(() => {
    async function loadEvents() {
      setLoading(true);
      try {
        const res = await eventsApi.getEvents({
          q: searchQuery,
          category: selectedCategory,
          mode: selectedMode,
        });
        if (res.success && res.data) {
          setEvents(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(loadEvents, 150);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory, selectedMode]);

  return (
    <div style={{ padding: '48px 0 96px', position: 'relative', overflow: 'hidden' }}>
      {/* Animated Ambient Glows */}
      <div className="section-ambient-backdrop">
        <div className="ambient-glow-orb ambient-glow-orb-lime" style={{ top: '5%', left: '-5%', opacity: 0.7 }} />
        <div className="ambient-glow-orb ambient-glow-orb-cyan" style={{ top: '25%', right: '-8%', opacity: 0.6 }} />
        <div className="ambient-glow-orb ambient-glow-orb-purple" style={{ bottom: '15%', left: '20%', opacity: 0.5 }} />
      </div>

      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        {/* Page Header */}
        <div style={{ marginBottom: '40px' }}>
          <div className="eyebrow" style={{ marginBottom: '8px' }}>DIRECTORY</div>
          <h1 className="editorial-title" style={{ fontSize: 'clamp(2.4rem, 4vw, 3.4rem)', marginBottom: '14px' }}>
            Explore Technical Events<span className="gather-dot" />
          </h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', maxWidth: '640px' }}>
            Discover upcoming conferences, workshops, and meetups organized by developer communities around the world.
          </p>
        </div>

        {/* Filter Controls Bar */}
        <div style={{
          backgroundColor: 'var(--white)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '20px',
          marginBottom: '36px',
          boxShadow: 'var(--shadow-subtle)',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          {/* Search Input & Sort */}
          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{
              flex: 1,
              minWidth: 'min(100%, 220px)',
              display: 'flex',
              alignItems: 'center',
              backgroundColor: 'var(--bg-primary)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: '8px 14px'
            }}>
              <Search size={18} color="var(--text-muted)" style={{ marginRight: '10px' }} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by topic, speaker, or keyword..."
                style={{
                  width: '100%',
                  border: 'none',
                  outline: 'none',
                  backgroundColor: 'transparent',
                  fontSize: '0.9rem',
                  color: 'var(--text-primary)'
                }}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Mode:</span>
              <select
                value={selectedMode}
                onChange={(e) => setSelectedMode(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border)',
                  backgroundColor: 'var(--bg-primary)',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="All">All Formats</option>
                <option value="IN_PERSON">In-Person Only</option>
                <option value="ONLINE">Online Virtual</option>
                <option value="HYBRID">Hybrid</option>
              </select>
            </div>
          </div>

          {/* Category Chips */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflowX: 'auto', paddingBottom: '4px', WebkitOverflowScrolling: 'touch' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginRight: '6px', whiteSpace: 'nowrap' }}>
              Category:
            </span>
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    border: '1px solid',
                    borderColor: active ? 'var(--text-primary)' : 'var(--border)',
                    backgroundColor: active ? 'var(--text-primary)' : 'var(--bg-primary)',
                    color: active ? 'var(--btn-primary-text)' : 'var(--text-secondary)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    whiteSpace: 'nowrap'
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Count & Grid */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Showing <strong>{events.length}</strong> events
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '60px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
            Loading events...
          </div>
        ) : events.length === 0 ? (
          <div className="gather-card" style={{ padding: '60px 20px', textAlign: 'center', maxWidth: '500px', margin: '40px auto' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>No events found</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Try adjusting your search criteria or explore other categories.
            </p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('All'); setSelectedMode('All'); }}
              className="btn btn-secondary btn-sm"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid-cards">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
