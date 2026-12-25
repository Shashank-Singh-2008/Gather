'use client';

import React, { useState } from 'react';
import { db } from '@/lib/db';
import HackathonCard from '@/components/cards/HackathonCard';
import { Trophy, Flame, Calendar, Sparkles } from 'lucide-react';

export default function HackathonsDirectoryPage() {
  const allHackathons = db.getHackathons();
  const [activeTab, setActiveTab] = useState<'ALL' | 'LIVE' | 'UPCOMING'>('ALL');

  const filteredHackathons = allHackathons.filter(h => {
    if (activeTab === 'ALL') return true;
    return h.status === activeTab;
  });

  return (
    <div style={{ padding: '48px 0 96px', backgroundColor: 'transparent', position: 'relative', overflow: 'hidden' }}>
      {/* Animated Ambient Backdrops */}
      <div className="section-ambient-backdrop">
        <div className="ambient-glow-orb ambient-glow-orb-purple" style={{ top: '5%', right: '-5%', opacity: 0.7 }} />
        <div className="ambient-glow-orb ambient-glow-orb-lime" style={{ top: '35%', left: '-8%', opacity: 0.55 }} />
      </div>

      <div className="container" style={{ position: 'relative', zIndex: 1 }}>
        {/* Header */}
        <div style={{ marginBottom: '40px' }}>
          <div className="eyebrow" style={{ marginBottom: '8px' }}>HACKATHON ENGINE</div>
          <h1 className="editorial-title" style={{ fontSize: 'clamp(2.4rem, 4vw, 3.4rem)', marginBottom: '14px' }}>
            High-Stakes Hackathons<span className="gather-dot" />
          </h1>
          <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', maxWidth: '640px' }}>
            Compete in multi-round global competitions, solve real technical challenges, build with agent swarms, and win cash prizes.
          </p>
        </div>

        {/* Tab Switcher */}
        <div style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '1px solid var(--border)',
          marginBottom: '36px',
          overflowX: 'auto',
          WebkitOverflowScrolling: 'touch'
        }}>
          {(['ALL', 'LIVE', 'UPCOMING'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`tab-button ${activeTab === tab ? 'active' : ''}`}
            >
              {tab === 'ALL' ? 'All Competitions' : tab === 'LIVE' ? '🔥 Live Now' : 'Upcoming'}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid-cards">
          {filteredHackathons.map((hackathon) => (
            <HackathonCard key={hackathon.id} hackathon={hackathon} />
          ))}
        </div>
      </div>
    </div>
  );
}
