'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { db } from '@/lib/db';
import { Hackathon } from '@/lib/types';
import { hackathonsApi } from '@/lib/api';
import {
  Trophy, Flame,
  Send, Award
} from 'lucide-react';

export default function HackathonDetailPage() {
  const params = useParams();
  const hackathonId = params.hackathonId as string;
  const [hackathon, setHackathon] = useState<Hackathon>(() => db.getHackathonById(hackathonId) || db.getHackathons()[0]);

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'TRACKS' | 'PROBLEMS' | 'RUBRIC' | 'JUDGES'>('OVERVIEW');

  useEffect(() => {
    async function loadHackathon() {
      const res = await hackathonsApi.getHackathonById(hackathonId);
      if (res.success && res.data) {
        setHackathon(res.data);
      }
    }
    loadHackathon();
  }, [hackathonId]);

  return (
    <div style={{ paddingBottom: '96px', backgroundColor: 'var(--bg-primary)' }}>
      {/* Banner */}
      <div style={{
        width: '100%',
        height: '320px',
        position: 'relative',
        backgroundColor: 'var(--dark-bg)',
        overflow: 'hidden'
      }}>
        <img
          src={hackathon.bannerImage}
          alt={hackathon.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.55 }}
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
        {/* Top Header Card */}
        <div className="gather-card" style={{ padding: '36px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span className="badge badge-lime" style={{ fontSize: '0.85rem' }}>
                <Trophy size={14} /> Prize Pool: {hackathon.prizePool}
              </span>
              <span className="badge badge-live">
                <Flame size={14} /> {hackathon.status}
              </span>
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Team Size: {hackathon.teamSizeMin} - {hackathon.teamSizeMax} Members
            </div>
          </div>

          <h1 className="editorial-title" style={{ fontSize: 'clamp(2.2rem, 4vw, 3.2rem)', marginBottom: '16px' }}>
            {hackathon.title}
          </h1>

          <p style={{ fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: '780px', marginBottom: '28px' }}>
            {hackathon.tagline}
          </p>

          {/* Action CTAs */}
          <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
            <a href={`/hackathons/${hackathon.id}/submit`} className="btn btn-accent btn-lg">
              <Send size={18} /> Submit Project
            </a>
            <a href={`/hackathons/${hackathon.id}/leaderboard`} className="btn btn-secondary btn-lg">
              <Award size={18} /> View Live Leaderboard
            </a>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '1px solid var(--border)',
          marginBottom: '32px',
          overflowX: 'auto',
          WebkitOverflowScrolling: 'touch',
          paddingBottom: '4px'
        }}>
          {(['OVERVIEW', 'TRACKS', 'PROBLEMS', 'RUBRIC', 'JUDGES'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`tab-button ${activeTab === tab ? 'active' : ''}`}
            >
              {tab.charAt(0) + tab.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'OVERVIEW' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '32px' }}>
            <div>
              <div className="eyebrow" style={{ marginBottom: '12px' }}>ABOUT THE COMPETITION</div>
              <p style={{ fontSize: '1.05rem', lineHeight: 1.7, color: 'var(--text-primary)', marginBottom: '24px' }}>
                {hackathon.description}
              </p>

              <div className="eyebrow" style={{ marginBottom: '12px' }}>RULES & ELIGIBILITY</div>
              <ul style={{ listStyle: 'disc', paddingLeft: '20px', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {hackathon.rules.map((rule, i) => (
                  <li key={i}>{rule}</li>
                ))}
              </ul>
            </div>

            <div className="gather-card" style={{ padding: '28px' }}>
              <div className="eyebrow" style={{ marginBottom: '16px' }}>TIMELINE MILESTONES</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>REGISTRATION CLOSES</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>{hackathon.registrationDeadline}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>HACK PERIOD START</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>{hackathon.startDate}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>FINAL SUBMISSION CUTOFF</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>{hackathon.endDate}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'TRACKS' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: '20px' }}>
            {hackathon.tracks.map((track) => (
              <div key={track.id} className="gather-card" style={{ padding: '24px' }}>
                <span className="badge badge-lime" style={{ marginBottom: '12px' }}>
                  Prize: {track.prizePool}
                </span>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>{track.title}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {track.description}
                </p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'PROBLEMS' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {hackathon.problemStatements.map((prob) => (
              <div key={prob.id} className="gather-card" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                  <span className="badge badge-neutral">{prob.difficulty}</span>
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '8px' }}>{prob.title}</h3>
                <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '16px' }}>
                  {prob.description}
                </p>
                <div>
                  <div className="eyebrow" style={{ marginBottom: '6px' }}>EXPECTED DELIVERABLES</div>
                  <ul style={{ listStyle: 'disc', paddingLeft: '20px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {prob.deliverables.map((del, i) => (
                      <li key={i}>{del}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'RUBRIC' && (
          <div className="gather-card" style={{ padding: '28px' }}>
            <div className="eyebrow" style={{ marginBottom: '8px' }}>EVALUATION CRITERIA</div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '20px' }}>Transparent Judging Rubric</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {hackathon.rubric.map((crit) => (
                <div key={crit.id} style={{
                  padding: '16px',
                  backgroundColor: 'var(--bg-primary)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1rem' }}>{crit.name}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{crit.description}</div>
                  </div>
                  <div className="badge badge-lime" style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
                    {crit.weight}% Weight
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'JUDGES' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: '20px' }}>
            {hackathon.judges.map((j) => (
              <div key={j.id} className="gather-card" style={{ padding: '20px', display: 'flex', gap: '16px', alignItems: 'center' }}>
                <img
                  src={j.avatar}
                  alt={j.name}
                  style={{ width: '56px', height: '56px', borderRadius: 'var(--radius-md)', objectFit: 'cover' }}
                />
                <div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700 }}>{j.name}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{j.title}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{j.company}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
