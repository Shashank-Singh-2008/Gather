'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/db';
import { ProjectSubmission, Hackathon } from '@/lib/types';
import {
  CheckCircle2, Github, Globe, Video,
  Lock, ShieldAlert
} from 'lucide-react';
import { getSession, UserSession } from '@/lib/auth';
import { hackathonsApi, judgingApi, submissionsApi } from '@/lib/api';

export default function JudgingPortalPage() {
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [submissions, setSubmissions] = useState<ProjectSubmission[]>([]);
  const [selectedSub, setSelectedSub] = useState<ProjectSubmission | null>(null);
  const [hackathon, setHackathon] = useState<Hackathon | null>(null);

  // Rubric Scores State (0 to 10 for each criteria)
  const [scores, setScores] = useState<{ [critId: string]: number }>({
    'crit-innovation': 9,
    'crit-execution': 9,
    'crit-ux': 8,
    'crit-presentation': 9
  });
  const [privateNotes, setPrivateNotes] = useState('');
  const [publicFeedback, setPublicFeedback] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    const session = getSession();
    setCurrentUser(session);
    setAuthChecked(true);

    async function loadData() {
      try {
        const res = await submissionsApi.getSubmissions();
        if (res && res.data && res.data.length > 0) {
          setSubmissions(res.data);
          setSelectedSub(res.data[0]);
          const hackRes = await hackathonsApi.getHackathonById(res.data[0].hackathonId);
          if (hackRes.success && hackRes.data) {
            setHackathon(hackRes.data);
          } else {
            const hack = db.getHackathonById(res.data[0].hackathonId);
            if (hack) setHackathon(hack);
          }
          return;
        }
      } catch (err) {
        console.warn('API error, falling back to local submissions:', err);
      }
    }
    loadData();
  }, []);

  const rubric = hackathon?.rubric || [
    { id: 'crit-innovation', name: 'Innovation & Originality', weight: 30, maxScore: 10, description: 'Novelty of approach' },
    { id: 'crit-execution', name: 'Technical Execution', weight: 30, maxScore: 10, description: 'Code quality and stability' },
    { id: 'crit-ux', name: 'User Experience', weight: 20, maxScore: 10, description: 'Intuitive ergonomics' },
    { id: 'crit-presentation', name: 'Pitch & Demo', weight: 20, maxScore: 10, description: 'Clarity of presentation' }
  ];

  // Calculate live weighted score
  const weightedTotal = rubric.reduce((sum, r) => {
    const s = scores[r.id] ?? 8;
    return sum + (s * (r.weight / 100));
  }, 0);

  const handleSaveEvaluation = async () => {
    if (!selectedSub) return;
    setIsSaving(true);
    setSaveSuccess(false);
    setSaveError(null);

    try {
      const roundedTotal = Number(weightedTotal.toFixed(1));
      const result = await judgingApi.submitEvaluation({
        submissionId: selectedSub.id,
        scores,
        weightedTotal: roundedTotal,
        privateNotes,
        publicFeedback,
        judgeName: currentUser?.name,
      });

      if (result.success) {
        setSaveSuccess(true);
        const score = (result.data as any)?.weightedTotal ?? roundedTotal;
        setSubmissions(prev => prev.map(s => s.id === selectedSub.id ? { ...s, status: 'EVALUATED', averageScore: score } : s));
        setSelectedSub({ ...selectedSub, status: 'EVALUATED', averageScore: score });
        setTimeout(() => setSaveSuccess(false), 3500);
      } else {
        setSaveError(result.message || 'Failed to record evaluation.');
      }
    } catch (err: any) {
      setSaveError(err?.message || 'Error recording evaluation.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!authChecked) {
    return <div style={{ padding: '120px 0', textAlign: 'center', color: 'var(--text-muted)' }}>Verifying judge credentials...</div>;
  }

  if (!currentUser) {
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
            <div className="eyebrow" style={{ marginBottom: '8px' }}>JUDGE AUTHENTICATION REQUIRED</div>
            <h1 className="editorial-title" style={{ fontSize: '1.85rem', marginBottom: '12px' }}>
              Sign In to Judging Portal
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.5, marginBottom: '28px' }}>
              Submission scoring and deliberation notes are restricted to verified hackathon judges.
            </p>
            <a
              href={`/login?role=JUDGE&redirect=${encodeURIComponent('/judge/evaluations')}`}
              className="btn btn-primary btn-lg"
              style={{ width: '100%', fontWeight: 700 }}
            >
              Log In as Judge
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (currentUser.role !== 'JUDGE' && currentUser.role !== 'ADMIN') {
    return (
      <div style={{ padding: '80px 0 120px', backgroundColor: 'var(--bg-primary)' }}>
        <div className="container" style={{ maxWidth: '520px' }}>
          <div className="gather-card" style={{ padding: '48px 36px', textAlign: 'center' }}>
            <div style={{
              width: '60px', height: '60px', borderRadius: '50%',
              backgroundColor: 'var(--danger-light)', color: 'var(--danger)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px'
            }}>
              <ShieldAlert size={26} />
            </div>
            <div className="eyebrow" style={{ marginBottom: '8px' }}>RESTRICTED WORKSPACE</div>
            <h1 className="editorial-title" style={{ fontSize: '1.85rem', marginBottom: '12px' }}>
              Judge Privileges Required
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.5, marginBottom: '28px' }}>
              You are signed in as <strong>{currentUser.name}</strong> ({currentUser.role}). Only assigned judges or administrators can submit hackathon evaluations.
            </p>
            <a href="/dashboard" className="btn btn-secondary btn-lg" style={{ width: '100%' }}>
              Return to Dashboard
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0 96px', backgroundColor: 'var(--bg-primary)' }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div className="eyebrow" style={{ marginBottom: '6px' }}>OFFICIAL JUDGING WORKSPACE</div>
          <h1 className="editorial-title" style={{ fontSize: '2.4rem' }}>
            Submission Evaluations<span className="gather-dot" />
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
            Review assigned team submissions, test live demos, and score across the weighted evaluation rubric.
          </p>
        </div>

        {/* Layout: Sidebar Submissions List (Left) + Evaluation Workspace (Right) */}
        <div className="grid-judge-layout">
          {/* Left Column: Assigned Submissions */}
          <div>
            <div className="eyebrow" style={{ marginBottom: '12px' }}>
              ASSIGNED SUBMISSIONS ({submissions.length})
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {submissions.map((sub) => {
                const isSelected = selectedSub?.id === sub.id;
                return (
                  <div
                    key={sub.id}
                    onClick={() => {
                      setSelectedSub(sub);
                      setSaveSuccess(false);
                    }}
                    className="gather-card"
                    style={{
                      padding: '18px',
                      cursor: 'pointer',
                      border: isSelected ? '2px solid var(--text-primary)' : '1px solid var(--border)',
                      backgroundColor: isSelected ? 'var(--white)' : 'var(--bg-secondary)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <span className="badge badge-neutral" style={{ fontSize: '0.72rem' }}>
                        {sub.trackTitle.split('&')[0]}
                      </span>
                      <span className={`badge ${sub.status === 'EVALUATED' ? 'badge-lime' : 'badge-neutral'}`} style={{ fontSize: '0.7rem' }}>
                        {sub.status === 'EVALUATED' ? `Evaluated (${sub.averageScore?.toFixed(1)})` : 'Pending Score'}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '4px' }}>
                      {sub.title}
                    </h3>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      Team: {sub.teamName}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Deep-Dive Review & Rubric Sliders */}
          <div>
            {selectedSub ? (
              <div className="gather-card" style={{ padding: 'clamp(20px, 4vw, 32px)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                  <span className="badge badge-neutral">{selectedSub.trackTitle}</span>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {selectedSub.repoUrl && (
                      <a href={selectedSub.repoUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                        <Github size={14} /> Repository
                      </a>
                    )}
                    {selectedSub.demoUrl && (
                      <a href={selectedSub.demoUrl} target="_blank" rel="noreferrer" className="btn btn-secondary btn-sm">
                        <Globe size={14} /> Live Demo
                      </a>
                    )}
                  </div>
                </div>

                <h2 style={{ fontSize: '1.7rem', fontWeight: 800, marginBottom: '6px' }}>
                  {selectedSub.title}
                </h2>
                <div style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginBottom: '24px' }}>
                  {selectedSub.tagline}
                </div>

                {/* Description & Tech Stack */}
                <div style={{ marginBottom: '28px', padding: '20px', backgroundColor: 'var(--bg-primary)', borderRadius: 'var(--radius-md)' }}>
                  <div className="eyebrow" style={{ marginBottom: '8px' }}>SOLUTION & ARCHITECTURE</div>
                  <p style={{ fontSize: '0.92rem', lineHeight: 1.6, color: 'var(--text-primary)', marginBottom: '14px' }}>
                    {selectedSub.description}
                  </p>

                  <div className="eyebrow" style={{ marginBottom: '6px' }}>TECH STACK</div>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {selectedSub.techStack.map((tech, i) => (
                      <span key={i} className="badge badge-dark" style={{ fontSize: '0.75rem' }}>
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Scoring Rubric Sliders */}
                <div style={{ marginBottom: '32px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                    <div>
                      <div className="eyebrow">WEIGHTED RUBRIC</div>
                      <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Evaluation Scores (0 – 10)</h3>
                    </div>

                    {/* Dynamic Weighted Total */}
                    <div style={{
                      backgroundColor: 'var(--dark-bg)',
                      color: 'var(--accent-primary)',
                      padding: '10px 20px',
                      borderRadius: 'var(--radius-md)',
                      textAlign: 'right'
                    }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: 600, color: '#AAAAAA' }}>WEIGHTED TOTAL</div>
                      <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>
                        {weightedTotal.toFixed(1)} <span style={{ fontSize: '0.9rem', color: '#888' }}>/ 10</span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                    {rubric.map((crit) => {
                      const currentVal = scores[crit.id] ?? 8;
                      return (
                        <div key={crit.id} style={{ padding: '16px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <div>
                              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{crit.name}</span>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '8px' }}>
                                ({crit.weight}% weight)
                              </span>
                            </div>
                            <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>{currentVal} / 10</span>
                          </div>

                          <input
                            type="range"
                            min="0"
                            max="10"
                            step="0.5"
                            value={currentVal}
                            onChange={(e) => setScores({ ...scores, [crit.id]: parseFloat(e.target.value) })}
                            style={{
                              width: '100%',
                              accentColor: 'var(--text-primary)',
                              cursor: 'pointer'
                            }}
                          />
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                            {crit.description}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Notes & Feedback Fields */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '28px' }}>
                  <div>
                    <label className="form-label">Private Notes (Internal deliberation only)</label>
                    <textarea
                      className="form-input"
                      rows={3}
                      placeholder="Observations on latency, code quality, edge cases, or potential concerns..."
                      value={privateNotes}
                      onChange={(e) => setPrivateNotes(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="form-label">Public Team Feedback (Shared with participants)</label>
                    <textarea
                      className="form-input"
                      rows={3}
                      placeholder="Encouraging constructive feedback on their implementation and demo..."
                      value={publicFeedback}
                      onChange={(e) => setPublicFeedback(e.target.value)}
                    />
                  </div>
                </div>

                {saveError && (
                  <div style={{
                    padding: '12px 16px',
                    backgroundColor: 'var(--danger-light)',
                    color: 'var(--danger)',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    marginBottom: '20px'
                  }}>
                    {saveError}
                  </div>
                )}

                {saveSuccess && (
                  <div style={{
                    padding: '12px 16px',
                    backgroundColor: 'var(--success-light)',
                    color: 'var(--success)',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginBottom: '20px'
                  }}>
                    <CheckCircle2 size={18} /> Evaluation recorded successfully! Live leaderboard updated.
                  </div>
                )}

                {/* Save Evaluation Button */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                  <a href={`/hackathons/${selectedSub.hackathonId}/leaderboard`} className="btn btn-secondary">
                    Check Leaderboard
                  </a>
                  <button
                    onClick={handleSaveEvaluation}
                    disabled={isSaving}
                    className="btn btn-accent btn-lg"
                  >
                    {isSaving ? 'Recording Scores...' : `Submit Evaluation (${weightedTotal.toFixed(1)} / 10)`}
                  </button>
                </div>
              </div>
            ) : (
              <div className="gather-card" style={{ padding: '60px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                Select a project from the list to begin evaluation.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
