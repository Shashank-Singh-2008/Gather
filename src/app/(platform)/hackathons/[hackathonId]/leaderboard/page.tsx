'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { db } from '@/lib/db';
import { LeaderboardEntry } from '@/lib/types';
import { Trophy, Award, ArrowLeft, ArrowUpRight, Github, Globe, Flame } from 'lucide-react';

import { hackathonsApi } from '@/lib/api';

export default function HackathonLeaderboardPage() {
  const params = useParams();
  const hackathonId = params.hackathonId as string;
  const hackathon = db.getHackathonById(hackathonId) || db.getHackathons()[0];

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    async function load() {
      const res = await hackathonsApi.getLeaderboard(hackathon.id);
      if (res.success && res.data) {
        setLeaderboard(res.data);
      }
    }
    load();
  }, [hackathon.id]);

  return (
    <div style={{ padding: '40px 0 96px', backgroundColor: 'var(--bg-primary)' }}>
      <div className="container" style={{ maxWidth: '960px' }}>
        <div style={{ marginBottom: '24px' }}>
          <a href={`/hackathons/${hackathon.id}`} style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '0.85rem',
            fontWeight: 600,
            color: 'var(--text-secondary)'
          }}>
            <ArrowLeft size={16} /> Back to Hackathon
          </a>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '36px',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div>
            <div className="eyebrow" style={{ marginBottom: '6px' }}>SCORING AGGREGATION</div>
            <h1 className="editorial-title" style={{ fontSize: '2.4rem' }}>
              Live Leaderboard<span className="gather-dot" />
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
              {hackathon.title} • Weighted aggregate of judge evaluations across all criteria.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <span className="badge badge-lime" style={{ fontSize: '0.85rem' }}>
              <Trophy size={14} /> Total Pool: {hackathon.prizePool}
            </span>
          </div>
        </div>

        {/* Podium Top 3 Cards */}
        {leaderboard.length >= 2 && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))',
            gap: '20px',
            marginBottom: '36px'
          }}>
            {leaderboard.slice(0, 3).map((item, idx) => (
              <div
                key={item.teamId}
                className="gather-card"
                style={{
                  padding: '24px',
                  border: idx === 0 ? '2px solid var(--accent-primary)' : '1px solid var(--border)',
                  position: 'relative'
                }}
              >
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  backgroundColor: idx === 0 ? 'var(--accent-primary)' : 'var(--bg-primary)',
                  fontWeight: 800,
                  fontSize: '0.9rem',
                  marginBottom: '12px'
                }}>
                  #{item.rank}
                </div>

                {item.prizeWon && (
                  <span className="badge badge-lime" style={{ position: 'absolute', top: '20px', right: '20px', fontSize: '0.75rem' }}>
                    {item.prizeWon}
                  </span>
                )}

                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '4px' }}>
                  {item.projectTitle}
                </h3>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '14px' }}>
                  by {item.teamName}
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingTop: '14px',
                  borderTop: '1px solid var(--border-secondary)'
                }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Track: {item.trackTitle.split('&')[0]}
                  </span>
                  <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    {item.totalScore.toFixed(1)} / 10
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Full Rankings Table */}
        <div className="gather-card" style={{ padding: '24px' }}>
          <div className="eyebrow" style={{ marginBottom: '16px' }}>ALL SUBMISSIONS RANKINGS</div>

          <div className="table-responsive-container">
            <table style={{ width: '100%', minWidth: '600px', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '12px 14px', fontWeight: 600 }}>Rank</th>
                  <th style={{ padding: '12px 14px', fontWeight: 600 }}>Project</th>
                  <th style={{ padding: '12px 14px', fontWeight: 600 }}>Team</th>
                  <th style={{ padding: '12px 14px', fontWeight: 600 }}>Track</th>
                  <th style={{ padding: '12px 14px', fontWeight: 600 }}>Score</th>
                  <th style={{ padding: '12px 14px', fontWeight: 600, textAlign: 'right' }}>Links</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((item) => (
                  <tr key={item.teamId} style={{ borderBottom: '1px solid var(--border-secondary)' }}>
                    <td style={{ padding: '14px', fontWeight: 800 }}>#{item.rank}</td>
                    <td style={{ padding: '14px', fontWeight: 700 }}>
                      {item.projectTitle}
                      {item.prizeWon && (
                        <div style={{ fontSize: '0.72rem', color: '#688E00', fontWeight: 700 }}>
                          🏆 {item.prizeWon}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '14px', color: 'var(--text-secondary)' }}>{item.teamName}</td>
                    <td style={{ padding: '14px' }}>
                      <span className="badge badge-neutral" style={{ fontSize: '0.75rem' }}>
                        {item.trackTitle.split('&')[0]}
                      </span>
                    </td>
                    <td style={{ padding: '14px', fontWeight: 800 }}>
                      {item.totalScore.toFixed(1)}
                    </td>
                    <td style={{ padding: '14px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        {item.repoUrl && (
                          <a href={item.repoUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                            <Github size={13} /> Repo
                          </a>
                        )}
                        {item.demoUrl && (
                          <a href={item.demoUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                            <Globe size={13} /> Demo
                          </a>
                        )}
                      </div>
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
