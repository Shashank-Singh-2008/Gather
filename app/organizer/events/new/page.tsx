'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Check, ArrowRight, ArrowLeft, Calendar, MapPin, 
  Ticket, Users, FileText, HelpCircle, Eye, Sparkles, Plus, Trash2, AlertCircle, Lock, Shield 
} from 'lucide-react';
import { getSession, setSession, UserSession } from '@/lib/auth';

const STEPS = [
  { id: 1, name: 'Basic Info' },
  { id: 2, name: 'Date & Time' },
  { id: 3, name: 'Venue / Virtual' },
  { id: 4, name: 'Ticketing' },
  { id: 5, name: 'Registration Form' },
  { id: 6, name: 'Agenda' },
  { id: 7, name: 'Speakers' },
  { id: 8, name: 'Rules & FAQ' },
  { id: 9, name: 'Preview' },
  { id: 10, name: 'Publish' }
];

export default function NewEventBuilderWizard() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Authentication State
  const [currentUser, setCurrentUser] = useState<UserSession | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  React.useEffect(() => {
    const session = getSession();
    setCurrentUser(session);
    setAuthChecked(true);
  }, []);

  // Validation State
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [stepErrorBanner, setStepErrorBanner] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [category, setCategory] = useState<'Tech' | 'AI' | 'Web3' | 'Design' | 'Open Source' | 'DevOps'>('Tech');
  const [description, setDescription] = useState('');
  
  const [date, setDate] = useState('Nov 20, 2026');
  const [endDate, setEndDate] = useState('Nov 21, 2026');
  const [time, setTime] = useState('09:30 AM - 05:30 PM IST');

  const [mode, setMode] = useState<'IN_PERSON' | 'ONLINE' | 'HYBRID'>('IN_PERSON');
  const [venueName, setVenueName] = useState('');
  const [address, setAddress] = useState('');

  const [ticketName, setTicketName] = useState('General Admission');
  const [ticketPrice, setTicketPrice] = useState(0);
  const [ticketCapacity, setTicketCapacity] = useState(250);

  const [customQuestion, setCustomQuestion] = useState('What are you most excited to learn at this event?');
  
  const [agendaItems, setAgendaItems] = useState([
    { id: '1', time: '10:00 AM', title: 'Keynote & Architecture Overview', description: 'Opening remarks' },
    { id: '2', time: '11:30 AM', title: 'Technical Deep Dive Session', description: 'Interactive workshop' }
  ]);

  const [speakers, setSpeakers] = useState([
    { id: '1', name: 'Devendra K.', role: 'Staff Systems Architect', company: 'Gather Labs', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80', bio: 'Distributed systems engineer.' }
  ]);

  const [rules, setRules] = useState([
    'All attendees must adhere to the Gather Developer Code of Conduct.',
    'Valid photo ID and digital QR ticket required for entry.'
  ]);
  const [newRuleInput, setNewRuleInput] = useState('');

  // Step Validation Logic
  const validateStep = (stepNumber: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (stepNumber === 1) {
      if (!title.trim()) {
        newErrors.title = 'Event title is mandatory';
      } else if (title.trim().length < 3) {
        newErrors.title = 'Event title must be at least 3 characters';
      }

      if (!tagline.trim()) {
        newErrors.tagline = 'Short tagline is mandatory';
      } else if (tagline.trim().length < 5) {
        newErrors.tagline = 'Tagline must be at least 5 characters';
      }

      if (!description.trim()) {
        newErrors.description = 'Detailed event description is mandatory';
      } else if (description.trim().length < 15) {
        newErrors.description = 'Please provide a detailed description (at least 15 characters)';
      }
    } else if (stepNumber === 2) {
      if (!date.trim()) {
        newErrors.date = 'Event start date is mandatory';
      }
      if (!time.trim()) {
        newErrors.time = 'Event schedule time & timezone are mandatory';
      }
    } else if (stepNumber === 3) {
      if (mode === 'IN_PERSON' || mode === 'HYBRID') {
        if (!venueName.trim()) {
          newErrors.venueName = 'Venue name is mandatory for in-person/hybrid events';
        }
        if (!address.trim()) {
          newErrors.address = 'Physical address is mandatory for in-person/hybrid events';
        }
      } else {
        // ONLINE
        if (!venueName.trim()) {
          newErrors.venueName = 'Virtual platform name (e.g. Zoom, Google Meet) is mandatory';
        }
        if (!address.trim()) {
          newErrors.address = 'Stream or meeting link is mandatory';
        }
      }
    } else if (stepNumber === 4) {
      if (!ticketName.trim()) {
        newErrors.ticketName = 'Ticket tier name is mandatory';
      }
      if (isNaN(ticketCapacity) || ticketCapacity <= 0) {
        newErrors.ticketCapacity = 'Total capacity must be at least 1 attendee';
      }
      if (isNaN(ticketPrice) || ticketPrice < 0) {
        newErrors.ticketPrice = 'Ticket price cannot be negative';
      }
    } else if (stepNumber === 5) {
      if (!customQuestion.trim()) {
        newErrors.customQuestion = 'Registration question cannot be empty';
      }
    } else if (stepNumber === 6) {
      if (agendaItems.length === 0) {
        newErrors.agenda = 'Please add at least one agenda item';
      } else {
        const hasBlank = agendaItems.some(i => !i.time.trim() || !i.title.trim());
        if (hasBlank) {
          newErrors.agenda = 'Each agenda session must have both a time and a session title';
        }
      }
    } else if (stepNumber === 7) {
      if (speakers.length === 0) {
        newErrors.speakers = 'Please add at least one speaker';
      } else {
        const hasBlank = speakers.some(s => !s.name.trim() || !s.role.trim());
        if (hasBlank) {
          newErrors.speakers = 'Speaker name and role/title are mandatory';
        }
      }
    } else if (stepNumber === 8) {
      if (rules.length === 0 || rules.every(r => !r.trim())) {
        newErrors.rules = 'Please add at least one rule or guideline';
      }
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setStepErrorBanner('Please fill in all mandatory details marked with * before proceeding.');
      return false;
    }

    setStepErrorBanner(null);
    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < 10) {
        setCurrentStep(currentStep + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleBack = () => {
    setErrors({});
    setStepErrorBanner(null);
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleStepClick = (targetStep: number) => {
    if (targetStep === currentStep) return;

    if (targetStep < currentStep) {
      // Allow going back freely to review previous steps
      setErrors({});
      setStepErrorBanner(null);
      setCurrentStep(targetStep);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // If clicking forward, validate current step first
    if (!validateStep(currentStep)) {
      return;
    }

    // Validate any intermediate steps between current and target
    for (let s = currentStep; s < targetStep; s++) {
      if (!validateStep(s)) {
        setCurrentStep(s);
        setStepErrorBanner(`Please complete the mandatory details in Step ${s} before jumping ahead.`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    setErrors({});
    setStepErrorBanner(null);
    setCurrentStep(targetStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearFieldError = (field: string) => {
    if (errors[field]) {
      setErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (stepErrorBanner && Object.keys(errors).length <= 1) {
      setStepErrorBanner(null);
    }
  };

  const handlePublish = async () => {
    // Validate all mandatory steps before publishing
    for (let s = 1; s <= 8; s++) {
      if (!validateStep(s)) {
        setCurrentStep(s);
        setStepErrorBanner(`Step ${s} has missing mandatory details. Please complete them before publishing.`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        tagline: tagline.trim(),
        category,
        description: description.trim(),
        mode,
        date: date.trim(),
        endDate: endDate.trim(),
        time: time.trim(),
        location: venueName.trim() || 'Bengaluru, India',
        venueName: venueName.trim(),
        address: address.trim(),
        capacity: ticketCapacity,
        ticketTiers: [
          {
            id: `tier-${Date.now()}`,
            name: ticketName.trim() || 'General Admission',
            description: 'Standard event pass',
            price: Number(ticketPrice),
            available: ticketCapacity,
            sold: 0,
            perks: ['Main Stage Access', 'Refreshments', 'Digital Certificate']
          }
        ],
        agenda: agendaItems,
        speakers,
        rules: rules.filter(r => r.trim().length > 0)
      };

      try {
        const { eventsApi } = await import('@/lib/api');
        const apiEvent = await eventsApi.createEvent(payload as any);
        if (apiEvent && (apiEvent as any).id) {
          router.push(`/events/${(apiEvent as any).id}`);
          return;
        }
      } catch (err) {
        console.warn('Backend event creation error, falling back:', err);
      }

      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success && data.data?.id) {
        router.push(`/events/${data.data.id}`);
      } else {
        alert(data.error || 'Failed to publish event');
      }
    } catch (e: any) {
      alert(e.message || 'Error publishing event');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Case 1: Checking authentication
  if (!authChecked) {
    return (
      <div style={{ padding: '120px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
        Verifying organizer credentials...
      </div>
    );
  }

  // Case 2: Not logged in -> Show Organizer Auth Gate
  if (!currentUser) {
    return (
      <div style={{ padding: '80px 0 120px', backgroundColor: 'var(--bg-primary)' }}>
        <div className="container" style={{ maxWidth: '540px' }}>
          <div className="gather-card" style={{ padding: '48px 36px', textAlign: 'center' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: 'var(--bg-primary)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              color: 'var(--text-primary)'
            }}>
              <Lock size={28} />
            </div>
            <div className="eyebrow" style={{ marginBottom: '8px' }}>ORGANIZER AUTHENTICATION REQUIRED</div>
            <h1 className="editorial-title" style={{ fontSize: '1.9rem', marginBottom: '12px' }}>
              Sign In to Organize Events
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.55, marginBottom: '28px' }}>
              Hosting technical meetups, developer summits, and hackathons requires an authenticated organizer account. Please log in or sign up to continue.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <a
                href={`/login?role=ORGANIZER&redirect=${encodeURIComponent('/organizer/events/new')}`}
                className="btn btn-primary btn-lg"
                style={{ width: '100%', fontWeight: 700 }}
              >
                Log In as Organizer
              </a>
              <a
                href={`/signup?role=ORGANIZER&redirect=${encodeURIComponent('/organizer/events/new')}`}
                className="btn btn-secondary btn-lg"
                style={{ width: '100%', fontWeight: 600 }}
              >
                Create Organizer Account
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Case 3: Logged in as Participant -> Prompt to enable Organizer mode
  if (currentUser.role !== 'ORGANIZER' && currentUser.role !== 'ADMIN') {
    return (
      <div style={{ padding: '80px 0 120px', backgroundColor: 'var(--bg-primary)' }}>
        <div className="container" style={{ maxWidth: '540px' }}>
          <div className="gather-card" style={{ padding: '48px 36px', textAlign: 'center' }}>
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              backgroundColor: '#F4FCE3',
              border: '1px solid #CFFF3F',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              color: '#2B5A00'
            }}>
              <Shield size={28} />
            </div>
            <div className="eyebrow" style={{ marginBottom: '8px' }}>ORGANIZER PERMISSION</div>
            <h1 className="editorial-title" style={{ fontSize: '1.8rem', marginBottom: '12px' }}>
              Activate Organizer Mode
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.55, marginBottom: '24px' }}>
              You are signed in as <strong>{currentUser.name}</strong> ({currentUser.role}). Enable Organizer privileges on your account to start hosting technical events.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button
                type="button"
                onClick={() => {
                  const updated: UserSession = { ...currentUser, role: 'ORGANIZER' };
                  setSession(updated);
                  setCurrentUser(updated);
                }}
                className="btn btn-accent btn-lg"
                style={{ width: '100%', fontWeight: 700 }}
              >
                ✨ Enable Organizer Mode & Continue
              </button>
              <a
                href={`/login?role=ORGANIZER&redirect=${encodeURIComponent('/organizer/events/new')}`}
                className="btn btn-secondary"
                style={{ width: '100%' }}
              >
                Switch Account
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '48px 0 96px', backgroundColor: 'var(--bg-primary)' }}>
      <div className="container" style={{ maxWidth: '880px' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div className="eyebrow" style={{ marginBottom: '6px' }}>EVENT BUILDER</div>
          <h1 className="editorial-title" style={{ fontSize: '2.4rem' }}>
            Create New Event<span className="gather-dot" />
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '8px', fontSize: '0.95rem' }}>
            Complete the 10 steps below to publish your technical gathering. Mandatory fields are marked with <span style={{ color: 'var(--danger)', fontWeight: 700 }}>*</span>.
          </p>
        </div>

        {/* 10-Step Progress Bar */}
        <div style={{
          backgroundColor: 'var(--white)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: 'clamp(14px, 3vw, 20px)',
          marginBottom: '24px',
          boxShadow: 'var(--shadow-subtle)'
        }}>
          {/* Mobile Step Tracker Banner */}
          <div className="show-on-mobile" style={{ marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', fontWeight: 700, marginBottom: '6px' }}>
              <span>Step {currentStep} of 10</span>
              <span style={{ color: 'var(--text-secondary)' }}>{STEPS[currentStep - 1]?.name}</span>
            </div>
            <div style={{ width: '100%', height: '4px', backgroundColor: 'var(--border-secondary)', borderRadius: '2px', overflow: 'hidden' }}>
              <div style={{ width: `${(currentStep / 10) * 100}%`, height: '100%', backgroundColor: 'var(--accent-primary)', transition: 'width 0.25s ease' }} />
            </div>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            overflowX: 'auto',
            WebkitOverflowScrolling: 'touch',
            gap: '8px',
            paddingBottom: '8px'
          }}>
            {STEPS.map((s) => {
              const isPast = s.id < currentStep;
              const isCurrent = s.id === currentStep;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleStepClick(s.id)}
                  title={`Step ${s.id}: ${s.name}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 12px',
                    borderRadius: 'var(--radius-pill)',
                    border: '1px solid',
                    borderColor: isCurrent ? 'var(--text-primary)' : isPast ? 'var(--accent-primary)' : 'var(--border-secondary)',
                    backgroundColor: isCurrent ? 'var(--text-primary)' : isPast ? '#F4FCE3' : 'transparent',
                    color: isCurrent ? 'var(--white)' : 'var(--text-primary)',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <span style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    backgroundColor: isCurrent ? 'var(--accent-primary)' : isPast ? '#CFFF3F' : '#E2E2DE',
                    color: '#151515',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.65rem',
                    fontWeight: 700
                  }}>
                    {isPast ? <Check size={10} /> : s.id}
                  </span>
                  <span>{s.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Global Mandatory Warning Banner */}
        {stepErrorBanner && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            backgroundColor: 'var(--danger-light)',
            border: '1px solid var(--danger)',
            borderRadius: 'var(--radius-md)',
            padding: '14px 18px',
            marginBottom: '20px',
            color: '#B71C1C',
            animation: 'fadeIn 0.2s ease-in-out'
          }}>
            <AlertCircle size={22} style={{ flexShrink: 0, color: 'var(--danger)' }} />
            <div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700 }}>Action Required</div>
              <div style={{ fontSize: '0.84rem' }}>{stepErrorBanner}</div>
            </div>
          </div>
        )}

        {/* Wizard Step Body */}
        <div className="gather-card" style={{ padding: '36px', marginBottom: '24px' }}>
          {/* STEP 1: Basic Info */}
          {currentStep === 1 && (
            <div>
              <div className="eyebrow" style={{ marginBottom: '8px' }}>STEP 01 OF 10</div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '6px' }}>Basic Information</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '22px' }}>
                Enter the core identity of your event. All details marked with <span style={{ color: 'var(--danger)', fontWeight: 700 }}>*</span> are mandatory.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>
                      Event Title <span style={{ color: 'var(--danger)' }}>*</span>
                    </label>
                    {errors.title && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--danger)', fontWeight: 600 }}>
                        {errors.title}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Distributed Database Architecture Summit"
                    value={title}
                    style={{
                      borderColor: errors.title ? 'var(--danger)' : undefined,
                      backgroundColor: errors.title ? '#FFF9F9' : undefined
                    }}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      clearFieldError('title');
                    }}
                  />
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>
                      Short Tagline <span style={{ color: 'var(--danger)' }}>*</span>
                    </label>
                    {errors.tagline && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--danger)', fontWeight: 600 }}>
                        {errors.tagline}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Consensus, Raft algorithms, and high-throughput LSM trees"
                    value={tagline}
                    style={{
                      borderColor: errors.tagline ? 'var(--danger)' : undefined,
                      backgroundColor: errors.tagline ? '#FFF9F9' : undefined
                    }}
                    onChange={(e) => {
                      setTagline(e.target.value);
                      clearFieldError('tagline');
                    }}
                  />
                </div>

                <div>
                  <label className="form-label" style={{ marginBottom: '6px' }}>Category</label>
                  <select
                    className="form-input"
                    value={category}
                    onChange={(e: any) => setCategory(e.target.value)}
                  >
                    <option value="Tech">Tech</option>
                    <option value="AI">AI & Machine Learning</option>
                    <option value="Open Source">Open Source</option>
                    <option value="Web3">Web3 & Decentralized</option>
                    <option value="Design">Design Systems</option>
                    <option value="DevOps">DevOps & Cloud</option>
                  </select>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>
                      Detailed Description <span style={{ color: 'var(--danger)' }}>*</span>
                    </label>
                    {errors.description && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--danger)', fontWeight: 600 }}>
                        {errors.description}
                      </span>
                    )}
                  </div>
                  <textarea
                    className="form-input"
                    rows={4}
                    placeholder="Provide a comprehensive breakdown of topics, who should attend, prerequisites, and what engineers will learn..."
                    value={description}
                    style={{
                      borderColor: errors.description ? 'var(--danger)' : undefined,
                      backgroundColor: errors.description ? '#FFF9F9' : undefined
                    }}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      clearFieldError('description');
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Date & Time */}
          {currentStep === 2 && (
            <div>
              <div className="eyebrow" style={{ marginBottom: '8px' }}>STEP 02 OF 10</div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '6px' }}>Date & Schedule</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '22px' }}>
                Set when your event commences and concludes. Start date and schedule timings are mandatory.
              </p>

              <div className="grid-form-2col">
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>
                      Start Date <span style={{ color: 'var(--danger)' }}>*</span>
                    </label>
                    {errors.date && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--danger)', fontWeight: 600 }}>
                        {errors.date}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Nov 20, 2026"
                    value={date}
                    style={{
                      borderColor: errors.date ? 'var(--danger)' : undefined,
                      backgroundColor: errors.date ? '#FFF9F9' : undefined
                    }}
                    onChange={(e) => {
                      setDate(e.target.value);
                      clearFieldError('date');
                    }}
                  />
                </div>

                <div>
                  <label className="form-label" style={{ marginBottom: '6px' }}>End Date (Optional)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Nov 21, 2026"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>
                      Time & Timezone <span style={{ color: 'var(--danger)' }}>*</span>
                    </label>
                    {errors.time && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--danger)', fontWeight: 600 }}>
                        {errors.time}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. 09:30 AM - 05:30 PM IST"
                    value={time}
                    style={{
                      borderColor: errors.time ? 'var(--danger)' : undefined,
                      backgroundColor: errors.time ? '#FFF9F9' : undefined
                    }}
                    onChange={(e) => {
                      setTime(e.target.value);
                      clearFieldError('time');
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Venue / Virtual */}
          {currentStep === 3 && (
            <div>
              <div className="eyebrow" style={{ marginBottom: '8px' }}>STEP 03 OF 10</div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '6px' }}>Venue / Virtual Setup</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '22px' }}>
                Define where attendees will gather. Location and address/link are mandatory so attendees can navigate to the venue or stream.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <label className="form-label" style={{ marginBottom: '8px' }}>Event Format</label>
                  <div style={{ display: 'flex', gap: '12px' }}>
                    {(['IN_PERSON', 'ONLINE', 'HYBRID'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          setMode(m);
                          clearFieldError('venueName');
                          clearFieldError('address');
                        }}
                        style={{
                          flex: 1,
                          padding: '12px',
                          borderRadius: 'var(--radius-md)',
                          border: mode === m ? '2px solid var(--text-primary)' : '1px solid var(--border)',
                          backgroundColor: mode === m ? 'var(--bg-primary)' : 'var(--white)',
                          fontWeight: 600,
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {m === 'IN_PERSON' ? 'In-Person' : m === 'ONLINE' ? 'Virtual (Stream)' : 'Hybrid'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>
                      {mode === 'ONLINE' ? 'Virtual Platform Name' : 'Venue Name'} <span style={{ color: 'var(--danger)' }}>*</span>
                    </label>
                    {errors.venueName && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--danger)', fontWeight: 600 }}>
                        {errors.venueName}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    className="form-input"
                    placeholder={mode === 'ONLINE' ? 'e.g. YouTube Live / Zoom Webinar' : 'e.g. Hasura Tech Hub, Indiranagar'}
                    value={venueName}
                    style={{
                      borderColor: errors.venueName ? 'var(--danger)' : undefined,
                      backgroundColor: errors.venueName ? '#FFF9F9' : undefined
                    }}
                    onChange={(e) => {
                      setVenueName(e.target.value);
                      clearFieldError('venueName');
                    }}
                  />
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>
                      {mode === 'ONLINE' ? 'Live Stream URL / Meeting Link' : 'Physical Address'} <span style={{ color: 'var(--danger)' }}>*</span>
                    </label>
                    {errors.address && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--danger)', fontWeight: 600 }}>
                        {errors.address}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    className="form-input"
                    placeholder={mode === 'ONLINE' ? 'e.g. https://meet.google.com/xyz-abc or https://youtube.com/live/...' : 'e.g. 100 Feet Road, HAL 2nd Stage, Bengaluru, Karnataka 560038'}
                    value={address}
                    style={{
                      borderColor: errors.address ? 'var(--danger)' : undefined,
                      backgroundColor: errors.address ? '#FFF9F9' : undefined
                    }}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      clearFieldError('address');
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Ticketing */}
          {currentStep === 4 && (
            <div>
              <div className="eyebrow" style={{ marginBottom: '8px' }}>STEP 04 OF 10</div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '6px' }}>Ticketing & Capacity</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '22px' }}>
                Set up admission tiers, price, and venue capacity limit. Capacity must be at least 1 attendee.
              </p>

              <div className="grid-form-2col">
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>
                      Tier Name <span style={{ color: 'var(--danger)' }}>*</span>
                    </label>
                    {errors.ticketName && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--danger)', fontWeight: 600 }}>
                        {errors.ticketName}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. General Admission Pass"
                    value={ticketName}
                    style={{
                      borderColor: errors.ticketName ? 'var(--danger)' : undefined,
                      backgroundColor: errors.ticketName ? '#FFF9F9' : undefined
                    }}
                    onChange={(e) => {
                      setTicketName(e.target.value);
                      clearFieldError('ticketName');
                    }}
                  />
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>
                      Price (INR, 0 for Free) <span style={{ color: 'var(--danger)' }}>*</span>
                    </label>
                    {errors.ticketPrice && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--danger)', fontWeight: 600 }}>
                        {errors.ticketPrice}
                      </span>
                    )}
                  </div>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={ticketPrice}
                    style={{
                      borderColor: errors.ticketPrice ? 'var(--danger)' : undefined,
                      backgroundColor: errors.ticketPrice ? '#FFF9F9' : undefined
                    }}
                    onChange={(e) => {
                      setTicketPrice(Number(e.target.value));
                      clearFieldError('ticketPrice');
                    }}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>
                      Total Attendee Capacity <span style={{ color: 'var(--danger)' }}>*</span>
                    </label>
                    {errors.ticketCapacity && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--danger)', fontWeight: 600 }}>
                        {errors.ticketCapacity}
                      </span>
                    )}
                  </div>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    value={ticketCapacity}
                    style={{
                      borderColor: errors.ticketCapacity ? 'var(--danger)' : undefined,
                      backgroundColor: errors.ticketCapacity ? '#FFF9F9' : undefined
                    }}
                    onChange={(e) => {
                      setTicketCapacity(Number(e.target.value));
                      clearFieldError('ticketCapacity');
                    }}
                  />
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    Tickets will automatically stop issuing once this limit is reached.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: Registration Form */}
          {currentStep === 5 && (
            <div>
              <div className="eyebrow" style={{ marginBottom: '8px' }}>STEP 05 OF 10</div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '6px' }}>Custom Registration Form</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '22px' }}>
                Name and Email are collected automatically by Gather. Define at least one custom question to ask each attendee during ticket checkout.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>
                      Registration Question <span style={{ color: 'var(--danger)' }}>*</span>
                    </label>
                    {errors.customQuestion && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--danger)', fontWeight: 600 }}>
                        {errors.customQuestion}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. What are you most excited to learn at this summit?"
                    value={customQuestion}
                    style={{
                      borderColor: errors.customQuestion ? 'var(--danger)' : undefined,
                      backgroundColor: errors.customQuestion ? '#FFF9F9' : undefined
                    }}
                    onChange={(e) => {
                      setCustomQuestion(e.target.value);
                      clearFieldError('customQuestion');
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: Agenda */}
          {currentStep === 6 && (
            <div>
              <div className="eyebrow" style={{ marginBottom: '8px' }}>STEP 06 OF 10</div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '6px' }}>Agenda Schedule</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                Publish the timeline of keynotes, sessions, and breaks. At least one session is mandatory.
              </p>

              {errors.agenda && (
                <div style={{ color: 'var(--danger)', fontSize: '0.84rem', fontWeight: 600, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <AlertCircle size={16} /> {errors.agenda}
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {agendaItems.map((item, idx) => (
                  <div key={item.id} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. 10:00 AM"
                      style={{
                        width: '140px',
                        borderColor: (!item.time.trim() && errors.agenda) ? 'var(--danger)' : undefined
                      }}
                      value={item.time}
                      onChange={(e) => {
                        const copy = [...agendaItems];
                        copy[idx].time = e.target.value;
                        setAgendaItems(copy);
                        clearFieldError('agenda');
                      }}
                    />
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Session Title (e.g. Keynote & Architecture Overview)"
                      style={{
                        flex: 1,
                        borderColor: (!item.title.trim() && errors.agenda) ? 'var(--danger)' : undefined
                      }}
                      value={item.title}
                      onChange={(e) => {
                        const copy = [...agendaItems];
                        copy[idx].title = e.target.value;
                        setAgendaItems(copy);
                        clearFieldError('agenda');
                      }}
                    />
                    {agendaItems.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setAgendaItems(agendaItems.filter((_, i) => i !== idx));
                        }}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--danger)',
                          cursor: 'pointer',
                          padding: '6px'
                        }}
                        title="Remove session"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setAgendaItems([...agendaItems, { id: `${Date.now()}`, time: '02:00 PM', title: 'Afternoon Technical Workshop', description: '' }]);
                    clearFieldError('agenda');
                  }}
                  className="btn btn-secondary btn-sm"
                  style={{ alignSelf: 'flex-start', marginTop: '10px' }}
                >
                  <Plus size={14} /> Add Agenda Session
                </button>
              </div>
            </div>
          )}

          {/* STEP 7: Speakers */}
          {currentStep === 7 && (
            <div>
              <div className="eyebrow" style={{ marginBottom: '8px' }}>STEP 07 OF 10</div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '6px' }}>Key Speakers</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                Highlight the engineers and leaders delivering talks. At least one speaker is mandatory.
              </p>

              {errors.speakers && (
                <div style={{ color: 'var(--danger)', fontSize: '0.84rem', fontWeight: 600, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <AlertCircle size={16} /> {errors.speakers}
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {speakers.map((spk, idx) => (
                  <div key={spk.id} style={{ padding: '16px', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                      <div style={{ flex: '1 1 min(100%, 220px)' }}>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Speaker Full Name *"
                          value={spk.name}
                          style={{
                            borderColor: (!spk.name.trim() && errors.speakers) ? 'var(--danger)' : undefined
                          }}
                          onChange={(e) => {
                            const copy = [...speakers];
                            copy[idx].name = e.target.value;
                            setSpeakers(copy);
                            clearFieldError('speakers');
                          }}
                        />
                      </div>
                      <div style={{ flex: '1 1 min(100%, 220px)' }}>
                        <input
                          type="text"
                          className="form-input"
                          placeholder="Role / Title & Company *"
                          value={spk.role}
                          style={{
                            borderColor: (!spk.role.trim() && errors.speakers) ? 'var(--danger)' : undefined
                          }}
                          onChange={(e) => {
                            const copy = [...speakers];
                            copy[idx].role = e.target.value;
                            setSpeakers(copy);
                            clearFieldError('speakers');
                          }}
                        />
                      </div>
                      {speakers.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            setSpeakers(speakers.filter((_, i) => i !== idx));
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--danger)',
                            cursor: 'pointer',
                            padding: '6px'
                          }}
                          title="Remove speaker"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setSpeakers([...speakers, { id: `${Date.now()}`, name: '', role: '', company: '', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80', bio: '' }]);
                  }}
                  className="btn btn-secondary btn-sm"
                  style={{ alignSelf: 'flex-start', marginTop: '6px' }}
                >
                  <Plus size={14} /> Add Speaker
                </button>
              </div>
            </div>
          )}

          {/* STEP 8: Rules & FAQ */}
          {currentStep === 8 && (
            <div>
              <div className="eyebrow" style={{ marginBottom: '8px' }}>STEP 08 OF 10</div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '6px' }}>Rules & Guidelines</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
                Specify community conduct, safety requirements, or admittance policies for this gathering.
              </p>

              {errors.rules && (
                <div style={{ color: 'var(--danger)', fontSize: '0.84rem', fontWeight: 600, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <AlertCircle size={16} /> {errors.rules}
                </div>
              )}

              <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
                {rules.map((r, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', backgroundColor: 'var(--bg-primary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                    <span style={{ fontSize: '0.88rem', color: 'var(--text-primary)' }}>• {r}</span>
                    {rules.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setRules(rules.filter((_, idx) => idx !== i))}
                        style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}
                        title="Remove rule"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </li>
                ))}
              </ul>

              <div style={{ display: 'flex', gap: '10px' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Add another event rule or guideline..."
                  value={newRuleInput}
                  onChange={(e) => setNewRuleInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newRuleInput.trim()) {
                      e.preventDefault();
                      setRules([...rules, newRuleInput.trim()]);
                      setNewRuleInput('');
                      clearFieldError('rules');
                    }
                  }}
                />
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    if (newRuleInput.trim()) {
                      setRules([...rules, newRuleInput.trim()]);
                      setNewRuleInput('');
                      clearFieldError('rules');
                    }
                  }}
                >
                  <Plus size={16} /> Add Rule
                </button>
              </div>
            </div>
          )}

          {/* STEP 9: Preview */}
          {currentStep === 9 && (
            <div>
              <div className="eyebrow" style={{ marginBottom: '8px' }}>STEP 09 OF 10</div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '6px' }}>Review Event Summary</h2>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '22px' }}>
                Review all details before publishing. Click on any step in the top bar if you need to make adjustments.
              </p>

              <div style={{
                padding: '26px',
                backgroundColor: 'var(--bg-primary)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border)',
                marginBottom: '20px'
              }}>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                  <span className="badge badge-neutral">{category}</span>
                  <span className="badge badge-lime">{mode}</span>
                  <span className="badge badge-neutral">Capacity: {ticketCapacity}</span>
                </div>
                <h3 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '8px' }}>
                  {title}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '16px' }}>
                  {tagline}
                </p>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-primary)', marginBottom: '18px', lineHeight: 1.6 }}>
                  {description}
                </p>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))',
                  gap: '12px',
                  paddingTop: '16px',
                  borderTop: '1px solid var(--border)'
                }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Date & Time</div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{date}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{time}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Venue / Location</div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{venueName}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{address}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>Admission</div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>{ticketName}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{ticketPrice === 0 ? 'Free Admission' : `₹${ticketPrice}`}</div>
                  </div>
                </div>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 16px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: '#F4FCE3',
                border: '1px solid #CFFF3F',
                color: '#2B5A00',
                fontSize: '0.85rem',
                fontWeight: 600
              }}>
                <Check size={18} /> All mandatory details verified. You are ready to launch!
              </div>
            </div>
          )}

          {/* STEP 10: Publish */}
          {currentStep === 10 && (
            <div style={{ textAlign: 'center', padding: '24px 0' }}>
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
              <h2 style={{ fontSize: '1.9rem', fontWeight: 800, marginBottom: '12px' }}>Ready to Launch Your Event?</h2>
              <p style={{ color: 'var(--text-secondary)', maxWidth: '540px', margin: '0 auto 28px', fontSize: '0.95rem' }}>
                Your event will be published immediately to the Gather explore directory. Digital ticketing with QR check-in capabilities and attendee management will be activated instantly.
              </p>
              <button
                onClick={handlePublish}
                disabled={isSubmitting}
                className="btn btn-accent btn-lg"
                style={{ padding: '16px 44px', fontSize: '1rem', fontWeight: 700 }}
              >
                {isSubmitting ? 'Publishing Event...' : '🚀 Publish Event Now'}
              </button>
            </div>
          )}

          {/* Navigation Controls */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '36px',
            paddingTop: '24px',
            borderTop: '1px solid var(--border-secondary)'
          }}>
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                className="btn btn-secondary"
              >
                <ArrowLeft size={16} /> Back
              </button>
            ) : <div />}

            {currentStep < 10 ? (
              <button
                type="button"
                onClick={handleNext}
                className="btn btn-primary"
              >
                Next Step <ArrowRight size={16} />
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
