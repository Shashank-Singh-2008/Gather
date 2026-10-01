'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { db } from '@/lib/db';
import { submissionsApi } from '@/lib/api';
import { 
  Send, ArrowLeft, CheckCircle2, AlertCircle, 
  Terminal, Globe, Video, FileText, Sparkles, Lock 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { getSession, UserSession } from '@/lib/auth';

export default function HackathonSubmitPage() {
  const params = useParams();
  const router = useRouter();
  const hackathonId = params.hackathonId as string;
  const hackathon = db.getHackathonById(hackathonId) || db.getHackathons()[0];

  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [teamName, setTeamName] = useState('Builder Swarm');
  const [trackId, setTrackId] = useState(hackathon.tracks[0]?.id || 'trk-devtools');
  const [repoUrl, setRepoUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [pitchDeckUrl, setPitchDeckUrl] = useState('');
  const [description, setDescription] = useState('');
  const [challenges, setChallenges] = useState('');
  const [techStackInput, setTechStackInput] = useState('TypeScript, Next.js, Rust, Claude 3.5 Sonnet');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const session = getSession();
    setCurrentUser(session);
    setAuthChecked(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !repoUrl) {
      setErrorMsg('Project title and GitHub repository URL are required.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const techStack = techStackInput.split(',').map(s => s.trim()).filter(Boolean);
      const res = await submissionsApi.createSubmission({
        hackathonId: hackathon.id,
        title,
        tagline,
        teamName,
        trackId,
        repoUrl,
        demoUrl,
        videoUrl,
        pitchDeckUrl,
        description,
        challenges,
        techStack,
      });

      if (res.success && res.data) {
        setSubmitted(true);
        try {
          confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        } catch (e) {}
        setTimeout(() => {
          router.push(`/hackathons/${hackathon.id}/leaderboard`);
        }, 2000);
      } else {
        setErrorMsg(res.message || 'Submission failed');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error communicating with server');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!authChecked) {
    return <div style={{ padding: '120px 0', textAlign: 'center', color: 'var(--text-muted)' }}>Checking participant credentials...</div>;
  }

  if (!currentUser) {
    return (
      <div style={{ padding: '80px 0 120px', backgroundColor: 'var(--bg-primary)' }}>
        <div className="container" style={{ maxWidth: '520px' }}>
          <div className="gather-card" style={{ padding: '48px 36px', textAlign: 'center' }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              backgroundColor: 'var(--bg-primary)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              color: 'var(--text-primary)'
            }}>
              <Lock size={26} />
            </div>
            <div className="eyebrow" style={{ marginBottom: '8px' }}>PARTICIPANT AUTHENTICATION REQUIRED</div>
            <h1 className="editorial-title" style={{ fontSize: '1.85rem', marginBottom: '12px' }}>
              Sign In to Submit Project
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', lineHeight: 1.5, marginBottom: '28px' }}>
              You must be logged in as a participant to submit code repositories, video demos, and project deliverables for {hackathon.title}.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <a
                href={`/login?role=PARTICIPANT&redirect=${encodeURIComponent(`/hackathons/${hackathon.id}/submit`)}`}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', fontWeight: 700 }}
              >
                Log In to Submit Project
              </a>
              <a
                href={`/signup?role=PARTICIPANT&redirect=${encodeURIComponent(`/hackathons/${hackathon.id}/submit`)}`}
                className="btn btn-secondary btn-lg"
                style={{ width: '100%', fontWeight: 600 }}
              >
                Sign Up as Participant
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '40px 0 96px', backgroundColor: 'var(--bg-primary)' }}>
      <div className="container" style={{ maxWidth: '780px' }}>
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

        <div style={{ marginBottom: '32px' }}>
          <div className="eyebrow" style={{ marginBottom: '6px' }}>SUBMISSION PORTAL</div>
          <h1 className="editorial-title" style={{ fontSize: '2.4rem' }}>
            Submit Your Project<span className="gather-dot" />
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>
            {hackathon.title} • Ensure repository is public and demo is accessible.
          </p>
        </div>

        {submitted ? (
          <div className="gather-card" style={{ padding: '48px 32px', textAlign: 'center' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'var(--accent-primary)',
              color: '#151515',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px'
            }}>
              <Sparkles size={32} />
            </div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '12px' }}>Project Submitted Successfully!</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Your submission has been queued for judging. Redirecting to the live leaderboard...
            </p>
            <a href={`/hackathons/${hackathon.id}/leaderboard`} className="btn btn-primary">
              View Leaderboard Now
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="gather-card" style={{ padding: '36px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {errorMsg && (
              <div style={{
                padding: '12px 16px',
                backgroundColor: 'var(--danger-light)',
                color: 'var(--danger)',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <AlertCircle size={16} /> {errorMsg}
              </div>
            )}

            <div>
              <label className="form-label">Project Title *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Sentinel: Autonomous CI/CD Self-Healing Agent"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="form-label">Tagline (One-sentence summary) *</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Real-time AST search and deterministic PR patch generation in 45s"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                required
              />
            </div>

            <div className="grid-form-2col">
              <div>
                <label className="form-label">Team Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">Competition Track</label>
                <select
                  className="form-input"
                  value={trackId}
                  onChange={(e) => setTrackId(e.target.value)}
                >
                  {hackathon.tracks.map((t) => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid-form-2col">
              <div>
                <label className="form-label">GitHub Repository URL *</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="url"
                    className="form-input"
                    placeholder="https://github.com/..."
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Live Demo URL</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://..."
                  value={demoUrl}
                  onChange={(e) => setDemoUrl(e.target.value)}
                />
              </div>
            </div>

            <div className="grid-form-2col">
              <div>
                <label className="form-label">3-Minute Video Demo URL (YouTube/Loom)</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://loom.com/share/..."
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                />
              </div>

              <div>
                <label className="form-label">Pitch Deck (Slides/PDF)</label>
                <input
                  type="url"
                  className="form-input"
                  placeholder="https://pitch.com/..."
                  value={pitchDeckUrl}
                  onChange={(e) => setPitchDeckUrl(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="form-label">Tech Stack (comma separated)</label>
              <input
                type="text"
                className="form-input"
                value={techStackInput}
                onChange={(e) => setTechStackInput(e.target.value)}
              />
            </div>

            <div>
              <label className="form-label">Detailed Solution & Architecture</label>
              <textarea
                className="form-input"
                rows={5}
                placeholder="Explain the architectural pattern, models used, and how your team solved the core challenge..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div>
              <label className="form-label">Challenges Faced & Edge Cases Solved</label>
              <textarea
                className="form-input"
                rows={3}
                placeholder="What was the most difficult technical hurdle and how did you resolve it?"
                value={challenges}
                onChange={(e) => setChallenges(e.target.value)}
              />
            </div>

            <div style={{
              paddingTop: '20px',
              borderTop: '1px solid var(--border-secondary)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Submissions are final once evaluation commences.
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-accent btn-lg"
              >
                <Send size={16} /> {isSubmitting ? 'Submitting...' : 'Final Submit Project'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
