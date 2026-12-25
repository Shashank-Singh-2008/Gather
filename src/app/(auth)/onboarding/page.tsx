'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Sparkles } from 'lucide-react';

export default function OnboardingPage() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<'PARTICIPANT' | 'ORGANIZER'>('PARTICIPANT');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['AI & Autonomous Agents', 'Systems & Rust']);

  const roles = [
    { id: 'PARTICIPANT', title: 'Participant / Hacker', desc: 'Discover events, join hackathons, and connect with engineers.' },
    { id: 'ORGANIZER', title: 'Event Organizer', desc: 'Host meetups, sell tickets, and manage check-in desks.' }
  ];

  const topics = [
    'AI & Autonomous Agents', 'Systems & Rust', 'Frontend & React', 
    'Cloud & Kubernetes', 'Web3 & Decentralization', 'Open Source', 
    'Security & Cryptography', 'Design Systems'
  ];

  const toggleInterest = (topic: string) => {
    if (selectedInterests.includes(topic)) {
      setSelectedInterests(selectedInterests.filter(t => t !== topic));
    } else {
      setSelectedInterests([...selectedInterests, topic]);
    }
  };

  const handleFinish = () => {
    if (selectedRole === 'ORGANIZER') {
      router.push('/organizer/dashboard');
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div style={{ padding: '64px 0 96px', backgroundColor: 'var(--bg-primary)' }}>
      <div className="container" style={{ maxWidth: '640px' }}>
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div className="eyebrow" style={{ marginBottom: '6px' }}>WELCOME TO GATHER</div>
          <h1 className="editorial-title" style={{ fontSize: '2.4rem' }}>
            What do you want to do on Gather?<span className="gather-dot" />
          </h1>
        </div>

        <div className="gather-card" style={{ padding: '36px' }}>
          {/* Step 1: Select Role */}
          <div style={{ marginBottom: '32px' }}>
            <div className="eyebrow" style={{ marginBottom: '12px' }}>PRIMARY OBJECTIVE</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {roles.map((r) => {
                const isSelected = selectedRole === r.id;
                return (
                  <div
                    key={r.id}
                    onClick={() => setSelectedRole(r.id as any)}
                    style={{
                      padding: '16px',
                      borderRadius: 'var(--radius-md)',
                      border: isSelected ? '2px solid var(--text-primary)' : '1px solid var(--border)',
                      backgroundColor: isSelected ? 'var(--bg-primary)' : 'var(--white)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '2px' }}>{r.title}</div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{r.desc}</div>
                    </div>
                    {isSelected && <Check size={18} color="#151515" />}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 2: Topics */}
          <div style={{ marginBottom: '32px' }}>
            <div className="eyebrow" style={{ marginBottom: '12px' }}>SELECT TECHNICAL INTERESTS</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {topics.map((topic) => {
                const active = selectedInterests.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => toggleInterest(topic)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 'var(--radius-pill)',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      border: '1px solid',
                      borderColor: active ? 'var(--text-primary)' : 'var(--border)',
                      backgroundColor: active ? 'var(--text-primary)' : 'var(--white)',
                      color: active ? 'var(--white)' : 'var(--text-secondary)',
                      cursor: 'pointer'
                    }}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={handleFinish}
            className="btn btn-accent btn-lg"
            style={{ width: '100%' }}
          >
            Complete Setup & Launch Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
