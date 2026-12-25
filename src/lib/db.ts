import {
  Event, Hackathon, Community, Registration,
  ProjectSubmission, JudgeEvaluation, LeaderboardEntry,
  Certificate, InAppNotification, User, UserRole
} from './types';

// In-memory data store that persists during the server lifecycle
export interface MockDatabase {
  users: User[];
  currentUser: User;
  events: Event[];
  registrations: Registration[];
  hackathons: Hackathon[];
  submissions: ProjectSubmission[];
  evaluations: JudgeEvaluation[];
  communities: Community[];
  certificates: Certificate[];
  notifications: InAppNotification[];
}

const initialUser: User = {
  id: 'usr_shashank',
  name: 'Shashank Singh',
  email: 'shashank@gather.build',
  username: 'shashank',
  role: 'ORGANIZER', // default role, easily toggleable between PARTICIPANT, ORGANIZER, JUDGE, ADMIN
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  bio: 'Product architect & full-stack engineer. Organizing tech meetups and building developer communities.',
  location: 'Bengaluru, India',
  skills: ['TypeScript', 'Next.js', 'Rust', 'PostgreSQL', 'AI Systems'],
  github: 'https://github.com',
  linkedin: 'https://linkedin.com',
  createdAt: '2025-01-15'
};

const initialEvents: Event[] = [
  {
    id: 'evt-ai-summit-2026',
    title: 'Global AI Builders Summit 2026',
    slug: 'global-ai-builders-summit-2026',
    tagline: 'Autonomous Agents, Large Reasoning Models & Production Inference',
    description: 'The premier annual gathering of artificial intelligence researchers, production ML engineers, and founders building autonomous multi-agent systems and real-time inference engines. Join 1,200+ engineers for two intensive days of technical deep dives, architectural war stories, and networking.',
    category: 'AI',
    mode: 'IN_PERSON',
    date: 'Oct 24, 2026',
    endDate: 'Oct 25, 2026',
    time: '09:00 AM - 06:00 PM IST',
    location: 'Bengaluru, India',
    venueName: 'The Leela Palace Convention Center',
    address: '23 Old Airport Road, HAL 2nd Stage, Kodihalli, Bengaluru, Karnataka 560008',
    bannerImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
    organizerId: 'usr_shashank',
    organizerName: 'Gather Foundation',
    organizerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    organizerEmail: 'events@gather.build',
    capacity: 1200,
    registeredCount: 842,
    isFeatured: true,
    status: 'PUBLISHED',
    ticketTiers: [
      {
        id: 'tkt-free-pass',
        name: 'Community Pass',
        description: 'Access to keynote sessions, open expo hall, and community stage talks.',
        price: 0,
        available: 500,
        sold: 430,
        perks: ['Main Stage Access', 'Expo Hall Entry', 'Digital Certificate', 'Lunch & Refreshments']
      },
      {
        id: 'tkt-pro-summit',
        name: 'Full Pro Pass',
        description: 'Complete all-access pass including hands-on workshops, VIP networking dinner, and speaker lounge.',
        price: 2499,
        available: 300,
        sold: 260,
        perks: ['Hands-on Agent Workshops', 'VIP Speaker Mixer', 'Swag Kit & Hardware Badge', 'Priority Check-in']
      }
    ],
    speakers: [
      {
        id: 'spk-1',
        name: 'Dr. Aris Thorne',
        role: 'Head of Systems AI',
        company: 'Anthropic Labs',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
        bio: 'Pioneered low-latency reasoning engines for real-time robotic agent coordination.'
      },
      {
        id: 'spk-2',
        name: 'Elena Rostova',
        role: 'Distinguished Engineer',
        company: 'Google DeepMind',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
        bio: 'Leading research on verifiable synthetic data pipelines for code synthesis.'
      }
    ],
    agenda: [
      {
        id: 'ag-1',
        time: '09:00 AM',
        title: 'Keynote: The Post-Transformer Reasoning Architecture',
        description: 'Architectural breakdown of state-space models and dynamic graph reasoning.',
        speakerId: 'spk-1'
      },
      {
        id: 'ag-2',
        time: '11:15 AM',
        title: 'Production Multi-Agent Orchestration Patterns',
        description: 'Zero-hallucination agentic handoffs and real-time execution sandboxes.',
        speakerId: 'spk-2'
      },
      {
        id: 'ag-3',
        time: '02:00 PM',
        title: 'High-Throughput Token Serving & vLLM Optimizations',
        description: 'Hardware-level kernel fusion and KV cache paging at 100k QPS.'
      }
    ],
    rules: [
      'Valid digital QR ticket required at badge collection desks.',
      'Laptops and chargers recommended for afternoon breakout workshops.',
      'Code of conduct: inclusive, zero-tolerance for harassment.'
    ],
    faqs: [
      {
        question: 'Will sessions be recorded and published?',
        answer: 'Yes, all main-stage keynotes and workshops will be available on Gather within 48 hours post-event.'
      },
      {
        question: 'Is parking available at the venue?',
        answer: 'Valet parking is included with both Community and Full Pro passes.'
      }
    ],
    tags: ['Artificial Intelligence', 'LLMs', 'Multi-Agent', 'Inference', 'Distributed Systems'],
    createdAt: '2026-08-01'
  },
  {
    id: 'evt-react-next-conf',
    title: 'React & Next.js Core Meetup',
    slug: 'react-next-core-meetup-2026',
    tagline: 'Server Components, React 19 Compiler & Streaming Microfrontends',
    description: 'An evening of deep technical conversations with core contributors and engineering leads building large-scale frontend platforms with Server Actions, PPR, and modern bundle pipelines.',
    category: 'Tech',
    mode: 'HYBRID',
    date: 'Nov 07, 2026',
    endDate: 'Nov 07, 2026',
    time: '05:30 PM - 09:00 PM IST',
    location: 'Bengaluru & Virtual Stream',
    venueName: 'Hasura Tech Hub, Indiranagar',
    address: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka',
    bannerImage: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
    organizerId: 'usr_shashank',
    organizerName: 'Bengaluru Developers Guild',
    organizerAvatar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=120&q=80',
    organizerEmail: 'organizers@bangaloredevs.org',
    capacity: 250,
    registeredCount: 215,
    isFeatured: true,
    status: 'PUBLISHED',
    ticketTiers: [
      {
        id: 'tkt-react-free',
        name: 'In-Person Pass',
        description: 'RSVP for seating at Hasura Tech Hub. Includes artisanal pizza, craft brews and networking.',
        price: 0,
        available: 150,
        sold: 140,
        perks: ['In-Person Seating', 'Networking Hour', 'Craft Brews & Pizza']
      },
      {
        id: 'tkt-react-stream',
        name: 'Global Stream Access',
        description: 'Interactive HD stream with live Q&A discord channel.',
        price: 0,
        available: 500,
        sold: 75,
        perks: ['Live Stream', 'Discord Stage Access']
      }
    ],
    speakers: [
      {
        id: 'spk-3',
        name: 'Karan Mehra',
        role: 'Staff UI Architect',
        company: 'Vercel Ecosystem Partner',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
        bio: 'Optimizing web vitals and React compiler compilation for millions of daily active users.'
      }
    ],
    agenda: [
      {
        id: 'ag-4',
        time: '06:00 PM',
        title: 'React 19 Memoization under the Hood',
        description: 'How the React Compiler transforms declarative code into optimized AST.'
      },
      {
        id: 'ag-5',
        time: '07:15 PM',
        title: 'Edge Microfrontends with Turbopack',
        description: 'Deploying sub-second federated applications.'
      }
    ],
    rules: ['Registration must match your photo ID at the security desk.'],
    faqs: [
      { question: 'Can I transfer my ticket?', answer: 'Yes, tickets can be reassigned directly from My Tickets.' }
    ],
    tags: ['React', 'Next.js', 'Frontend', 'TypeScript', 'Web Performance'],
    createdAt: '2026-08-10'
  },
  {
    id: 'evt-rust-systems',
    title: 'Rust High-Performance Systems Day',
    slug: 'rust-high-performance-systems-2026',
    tagline: 'Memory safety, zero-cost abstractions, and kernel-bypass networking',
    description: 'Deep dive into asynchronous Rust, Tokio runtime internals, SIMD vectorization, and building high-frequency financial and storage infrastructure.',
    category: 'Open Source',
    mode: 'IN_PERSON',
    date: 'Nov 14, 2026',
    endDate: 'Nov 14, 2026',
    time: '10:00 AM - 05:00 PM IST',
    location: 'Hyderabad, India',
    venueName: 'T-Hub Innovation Campus',
    address: 'Knowledge City, Raidurg, Hyderabad, Telangana 500081',
    bannerImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
    organizerId: 'usr_shashank',
    organizerName: 'Rustaceans India',
    organizerAvatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=120&q=80',
    organizerEmail: 'rust@gather.build',
    capacity: 400,
    registeredCount: 310,
    isFeatured: true,
    status: 'PUBLISHED',
    ticketTiers: [
      {
        id: 'tkt-rust-general',
        name: 'Standard Developer Entry',
        description: 'Full day access to talks, code clinics, and the evening hack sprint.',
        price: 499,
        available: 300,
        sold: 280,
        perks: ['Talks & Clinics', 'Conference T-Shirt', 'Catered Lunch']
      }
    ],
    speakers: [],
    agenda: [],
    rules: ['Bring your laptop configured with Rustup 1.80+.'],
    faqs: [],
    tags: ['Rust', 'Systems Programming', 'Linux', 'Concurrency'],
    createdAt: '2026-08-15'
  }
];

const initialHackathons: Hackathon[] = [
  {
    id: 'hack-autonomous-agents-2026',
    title: 'Global Autonomous Agent Hackathon 2026',
    tagline: 'Build next-generation autonomous workflows, reasoning swarms, and AI tools',
    description: 'A 48-hour global sprint to design and deploy autonomous AI systems that solve real problems in developer tooling, healthcare, finance, and climate modeling. Compete for $75,000 in cash prizes, cloud credits, and accelerator access.',
    organizerName: 'Gather Labs & AI Frontier Fund',
    organizerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=120&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
    prizePool: '$75,000',
    mode: 'ONLINE',
    status: 'LIVE',
    registrationDeadline: 'Nov 01, 2026',
    startDate: 'Nov 06, 2026',
    endDate: 'Nov 08, 2026',
    teamSizeMin: 1,
    teamSizeMax: 4,
    tracks: [
      {
        id: 'trk-devtools',
        title: 'Developer Experience & Autonomous Agents',
        description: 'Agents that debug, refactor, generate test suites, and orchestrate CI/CD pipelines.',
        prizePool: '$25,000',
        iconName: 'Terminal'
      },
      {
        id: 'trk-fintech',
        title: 'Agentic Finance & Risk Auditing',
        description: 'Autonomous financial modeling, compliance verification, and fraud detection systems.',
        prizePool: '$25,000',
        iconName: 'ShieldAlert'
      },
      {
        id: 'trk-climate',
        title: 'Climate & Resource Allocation',
        description: 'Optimization engines for renewable microgrids, carbon tracing, and smart agricultural sensor networks.',
        prizePool: '$25,000',
        iconName: 'Cpu'
      }
    ],
    problemStatements: [
      {
        id: 'prob-1',
        title: 'Zero-Context Codebase Understanding & Automated PR Generation',
        trackId: 'trk-devtools',
        difficulty: 'Advanced',
        description: 'Design an agent that can ingest an unfamiliar 500,000+ line repository, reproduce an open issue, write a passing test, and issue a minimal PR without human guidance.',
        deliverables: ['GitHub Repository', 'Live CLI/Web Demo', 'Benchmark report on SWE-bench style tasks']
      },
      {
        id: 'prob-2',
        title: 'Autonomous Multi-Bank Settlement & Discrepancy Reconciliation',
        trackId: 'trk-fintech',
        difficulty: 'Intermediate',
        description: 'Create a provably secure reconciliation agent that inspects ledger discrepancies in real time and flags malicious manipulation.',
        deliverables: ['Working prototype', 'Architecture diagram', '3-minute demo video']
      }
    ],
    rubric: [
      {
        id: 'crit-innovation',
        name: 'Innovation & Originality',
        description: 'Novelty of approach, uniqueness of the agent architecture, and depth of technical insight.',
        weight: 30,
        maxScore: 10
      },
      {
        id: 'crit-execution',
        name: 'Technical Execution & Architecture',
        description: 'Code quality, latency, test coverage, safety sandboxing, and reliability under edge cases.',
        weight: 30,
        maxScore: 10
      },
      {
        id: 'crit-ux',
        name: 'User Experience & Polish',
        description: 'Ease of deployment, developer documentation, intuitive UI or CLI ergonomics.',
        weight: 20,
        maxScore: 10
      },
      {
        id: 'crit-presentation',
        name: 'Pitch & Demonstration',
        description: 'Clarity of the problem statement, compelling live demonstration, and clear future vision.',
        weight: 20,
        maxScore: 10
      }
    ],
    sponsors: [
      { name: 'Google Cloud Vertex', tier: 'Title Partner', logo: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?auto=format&fit=crop&w=120&q=80' },
      { name: 'Anthropic', tier: 'Platinum Sponsor', logo: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=120&q=80' }
    ],
    judges: [
      {
        id: 'jdg-1',
        name: 'Maya Lin',
        title: 'Partner',
        company: 'Benchmark Capital',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=160&q=80'
      },
      {
        id: 'jdg-2',
        name: 'Vikram Seth',
        title: 'VP of AI Infrastructure',
        company: 'Scale AI',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80'
      }
    ],
    rules: [
      'All code must be authored during the 48-hour hackathon window.',
      'Open-source libraries and public foundation model APIs are allowed and encouraged.',
      'Teams must consist of 1 to 4 members.'
    ],
    registeredTeamsCount: 148,
    submissionsCount: 42
  }
];

const initialSubmissions: ProjectSubmission[] = [
  {
    id: 'sub-sentinel-ai',
    hackathonId: 'hack-autonomous-agents-2026',
    hackathonTitle: 'Global Autonomous Agent Hackathon 2026',
    teamId: 'team-sentinel',
    teamName: 'Sentinel Systems',
    title: 'Sentinel: Self-Healing CI/CD Agent Swarm',
    tagline: 'Autonomous root-cause diagnosis and deterministic PR patch generation in under 45 seconds.',
    trackId: 'trk-devtools',
    trackTitle: 'Developer Experience & Autonomous Agents',
    repoUrl: 'https://github.com/gather-demo/sentinel-agent',
    demoUrl: 'https://sentinel-agent.vercel.app',
    videoUrl: 'https://youtube.com/watch?v=demo',
    pitchDeckUrl: 'https://pitch.com/sentinel-gather',
    description: 'Sentinel continuously monitors failed GitHub Actions and Kubernetes pod crashes. When a build fails, Sentinel extracts runtime stacktraces, performs semantic AST search across changed files, spins up an isolated sandbox to reproduce the failure, synthesizes a minimal fix with unit tests, and submits an annotated pull request.',
    challenges: 'Ensuring zero hallucination in complex monorepos with circular dependencies required us to introduce a deterministic execution-guided verification loop.',
    techStack: ['TypeScript', 'Rust', 'Docker', 'Claude 3.5 Sonnet', 'Tree-sitter', 'Next.js'],
    screenshots: [
      'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=800&q=80'
    ],
    submittedAt: '2026-11-08 11:30 AM',
    status: 'EVALUATED',
    averageScore: 9.4
  },
  {
    id: 'sub-audit-flow',
    hackathonId: 'hack-autonomous-agents-2026',
    hackathonTitle: 'Global Autonomous Agent Hackathon 2026',
    teamId: 'team-flow',
    teamName: 'AuditFlow Core',
    title: 'AuditFlow: Real-Time Smart Contract Formal Verification',
    tagline: 'Continuous symbolic execution and vulnerability detection for DeFi liquidity pools.',
    trackId: 'trk-fintech',
    trackTitle: 'Agentic Finance & Risk Auditing',
    repoUrl: 'https://github.com/gather-demo/audit-flow',
    demoUrl: 'https://audit-flow.dev',
    description: 'AuditFlow combines LLM semantic invariant generation with SMT solvers (Z3) to mathematically prove the safety of decentralized transaction state machines.',
    challenges: 'Balancing solver timeout limits with exhaustive path exploration.',
    techStack: ['Rust', 'Solidity', 'Z3 Theorem Prover', 'Python'],
    screenshots: ['https://images.unsplash.com/photo-1642543492481-44e81e3914a7?auto=format&fit=crop&w=800&q=80'],
    submittedAt: '2026-11-08 10:15 AM',
    status: 'UNDER_REVIEW',
    averageScore: 8.8
  }
];

const initialEvaluations: JudgeEvaluation[] = [
  {
    id: 'eval-1',
    submissionId: 'sub-sentinel-ai',
    judgeId: 'jdg-1',
    judgeName: 'Maya Lin',
    scores: {
      'crit-innovation': 9,
      'crit-execution': 10,
      'crit-ux': 9,
      'crit-presentation': 10
    },
    weightedTotal: 9.5,
    privateNotes: 'Exceptional sandbox reproduction. Real enterprise value and clean code architecture.',
    publicFeedback: 'Brilliant demonstration of closed-loop verification. One of the strongest submissions in this track.',
    evaluatedAt: '2026-11-08 04:15 PM'
  }
];

const initialCommunities: Community[] = [
  {
    id: 'comm-bangalore-devs',
    name: 'Bengaluru Developers Guild',
    handle: 'bangaloredevs',
    tagline: 'India’s most vibrant collective of systems architects, hackers, and open-source contributors.',
    description: 'Founded in 2021, the Bengaluru Developers Guild hosts bi-weekly technical meetups, open-source hackathons, and systems architecture roundtables. Over 14,000 engineers learn and build together.',
    category: 'Engineering & Systems',
    location: 'Bengaluru, India',
    avatar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=200&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
    membersCount: 14200,
    eventsCount: 48,
    admins: [
      { name: 'Shashank Singh', role: 'Community Lead', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80' }
    ],
    rules: [
      'Focus on technical depth over generic promotional talks.',
      'No recruiters or cold sales pitches in discussion channels.',
      'Respectful, inclusive communication at all times.'
    ],
    discussionsCount: 382,
    isFeatured: true
  },
  {
    id: 'comm-rust-india',
    name: 'Rustaceans India',
    handle: 'rust-india',
    tagline: 'Zero-cost abstractions, memory safety, and fearless concurrency.',
    description: 'A community dedicated to advancing Rust adoption across backend infrastructure, systems tooling, WebAssembly, and embedded robotics.',
    category: 'Programming Languages',
    location: 'National / Online',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
    membersCount: 8400,
    eventsCount: 22,
    admins: [
      { name: 'Devendra K.', role: 'Moderator', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80' }
    ],
    rules: ['Share benchmarks and reproducible code samples.'],
    discussionsCount: 194,
    isFeatured: true
  }
];

const initialRegistrations: Registration[] = [
  {
    id: 'reg-001',
    eventId: 'evt-ai-summit-2026',
    eventTitle: 'Global AI Builders Summit 2026',
    eventDate: 'Oct 24, 2026',
    eventLocation: 'The Leela Palace, Bengaluru',
    userId: 'usr_shashank',
    userName: 'Shashank Singh',
    userEmail: 'shashank@gather.build',
    ticketTierId: 'tkt-pro-summit',
    ticketTierName: 'Full Pro Pass',
    pricePaid: 2499,
    status: 'CONFIRMED',
    checkInStatus: 'CHECKED_IN',
    checkInTime: '2026-10-24 08:45 AM',
    qrCodeToken: 'GATH-TKT-AI-994827',
    ticketId: 'tkt-ai-994827',
    registeredAt: '2026-08-14'
  },
  {
    id: 'reg-002',
    eventId: 'evt-react-next-conf',
    eventTitle: 'React & Next.js Core Meetup',
    eventDate: 'Nov 07, 2026',
    eventLocation: 'Hasura Tech Hub, Indiranagar',
    userId: 'usr_shashank',
    userName: 'Shashank Singh',
    userEmail: 'shashank@gather.build',
    ticketTierId: 'tkt-react-free',
    ticketTierName: 'In-Person Pass',
    pricePaid: 0,
    status: 'CONFIRMED',
    checkInStatus: 'NOT_CHECKED_IN',
    qrCodeToken: 'GATH-TKT-REACT-112049',
    ticketId: 'tkt-react-112049',
    registeredAt: '2026-08-20'
  }
];

const initialCertificates: Certificate[] = [
  {
    id: 'cert-gather-ai-2025',
    certificateNumber: 'GATH-CERT-2025-99214',
    recipientName: 'Shashank Singh',
    recipientEmail: 'shashank@gather.build',
    eventName: 'Global AI Builders Summit 2025',
    type: 'WINNER',
    awardTitle: '1st Place — Agent Systems Track',
    issueDate: 'October 28, 2025',
    issuerName: 'Gather Academic & Industry Board',
    issuerDesignation: 'Executive Director, Gather',
    qrVerificationUrl: 'https://gather.build/certificates/cert-gather-ai-2025'
  }
];

const initialNotifications: InAppNotification[] = [
  {
    id: 'notif-1',
    userId: 'usr_shashank',
    title: 'Registration Confirmed',
    message: 'Your Full Pro Pass for Global AI Builders Summit 2026 is confirmed. Check your digital ticket.',
    type: 'TICKET',
    read: false,
    createdAt: '2 hours ago',
    actionUrl: '/tickets/tkt-ai-994827'
  },
  {
    id: 'notif-2',
    userId: 'usr_shashank',
    title: 'Hackathon Judging Underway',
    message: 'Global Autonomous Agent Hackathon has moved to the evaluation phase. 42 submissions received.',
    type: 'HACKATHON',
    read: true,
    createdAt: 'Yesterday',
    actionUrl: '/judge/evaluations'
  }
];

// Global in-memory storage singleton
class DatabaseManager {
  private db: MockDatabase;

  constructor() {
    this.db = {
      users: [initialUser],
      currentUser: initialUser,
      events: initialEvents,
      registrations: initialRegistrations,
      hackathons: initialHackathons,
      submissions: initialSubmissions,
      evaluations: initialEvaluations,
      communities: initialCommunities,
      certificates: initialCertificates,
      notifications: initialNotifications
    };
  }

  getCurrentUser(): User {
    return this.db.currentUser;
  }

  registerUser(params: { name: string; email: string; role?: UserRole }): User {
    const email = params.email.toLowerCase().trim();
    const existing = this.db.users.find(u => u.email.toLowerCase() === email);
    if (existing) {
      return existing;
    }
    const newUser: User = {
      id: `usr-${Date.now()}`,
      name: params.name,
      email,
      username: email.split('@')[0],
      role: params.role || 'PARTICIPANT',
      avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(email)}`,
      bio: '',
      location: '',
      skills: [],
      createdAt: new Date().toISOString().split('T')[0],
    };
    this.db.users.push(newUser);
    this.db.currentUser = newUser;
    return newUser;
  }

  setUserRole(role: UserRole): User {
    this.db.currentUser.role = role;
    return this.db.currentUser;
  }

  getEvents(): Event[] {
    return this.db.events;
  }

  getEventById(id: string): Event | undefined {
    return this.db.events.find(e => e.id === id || e.slug === id);
  }

  createEvent(event: Omit<Event, 'id' | 'createdAt' | 'registeredCount'>): Event {
    const newEvent: Event = {
      ...event,
      id: `evt-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      registeredCount: 0
    };
    this.db.events.unshift(newEvent);
    return newEvent;
  }

  getRegistrations(userId?: string): Registration[] {
    if (userId) {
      return this.db.registrations.filter(r => r.userId === userId);
    }
    return this.db.registrations;
  }

  getRegistrationByTicketId(ticketId: string): Registration | undefined {
    return this.db.registrations.find(r => r.ticketId === ticketId || r.qrCodeToken === ticketId);
  }

  createRegistration(params: {
    eventId: string;
    ticketTierId: string;
    userName: string;
    userEmail: string;
    price: number;
  }): Registration {
    const event = this.getEventById(params.eventId);
    const tier = event?.ticketTiers.find(t => t.id === params.ticketTierId);

    const ticketId = `tkt-${Math.floor(100000 + Math.random() * 900000)}`;
    const reg: Registration = {
      id: `reg-${Date.now()}`,
      eventId: params.eventId,
      eventTitle: event?.title || 'Event Registration',
      eventDate: event?.date || 'Upcoming',
      eventLocation: event?.venueName || event?.location || 'Venue',
      userId: this.db.currentUser.id,
      userName: params.userName || this.db.currentUser.name,
      userEmail: params.userEmail || this.db.currentUser.email,
      ticketTierId: params.ticketTierId,
      ticketTierName: tier?.name || 'General Admission',
      pricePaid: params.price,
      status: 'CONFIRMED',
      checkInStatus: 'NOT_CHECKED_IN',
      qrCodeToken: `GATH-${ticketId.toUpperCase()}`,
      ticketId: ticketId,
      registeredAt: new Date().toISOString().split('T')[0]
    };

    this.db.registrations.unshift(reg);
    if (event) {
      event.registeredCount += 1;
      if (tier) tier.sold += 1;
    }
    return reg;
  }

  checkInTicket(tokenOrId: string): { success: boolean; message: string; registration?: Registration } {
    const reg = this.db.registrations.find(
      r => r.ticketId.toLowerCase() === tokenOrId.toLowerCase() ||
        r.qrCodeToken.toLowerCase() === tokenOrId.toLowerCase()
    );

    if (!reg) {
      return { success: false, message: 'Invalid Ticket QR Token or Ticket ID not found.' };
    }

    if (reg.checkInStatus === 'CHECKED_IN') {
      return {
        success: false,
        message: `Already checked in at ${reg.checkInTime || 'earlier today'}.`,
        registration: reg
      };
    }

    reg.checkInStatus = 'CHECKED_IN';
    reg.checkInTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' IST';
    return { success: true, message: `Successfully verified and checked in ${reg.userName}!`, registration: reg };
  }

  getHackathons(): Hackathon[] {
    return this.db.hackathons;
  }

  getHackathonById(id: string): Hackathon | undefined {
    return this.db.hackathons.find(h => h.id === id);
  }

  getSubmissions(hackathonId?: string): ProjectSubmission[] {
    if (hackathonId) {
      return this.db.submissions.filter(s => s.hackathonId === hackathonId);
    }
    return this.db.submissions;
  }

  getSubmissionById(id: string): ProjectSubmission | undefined {
    return this.db.submissions.find(s => s.id === id);
  }

  createSubmission(data: Omit<ProjectSubmission, 'id' | 'submittedAt' | 'status'>): ProjectSubmission {
    const newSub: ProjectSubmission = {
      ...data,
      id: `sub-${Date.now()}`,
      submittedAt: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'SUBMITTED',
      averageScore: 0
    };
    this.db.submissions.unshift(newSub);
    const hack = this.getHackathonById(data.hackathonId);
    if (hack) hack.submissionsCount += 1;
    return newSub;
  }

  getEvaluations(submissionId?: string): JudgeEvaluation[] {
    if (submissionId) {
      return this.db.evaluations.filter(e => e.submissionId === submissionId);
    }
    return this.db.evaluations;
  }

  submitJudgeEvaluation(evalData: Omit<JudgeEvaluation, 'id' | 'evaluatedAt'>): JudgeEvaluation {
    const newEval: JudgeEvaluation = {
      ...evalData,
      id: `eval-${Date.now()}`,
      evaluatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    this.db.evaluations.push(newEval);

    // Update submission status and average
    const sub = this.getSubmissionById(evalData.submissionId);
    if (sub) {
      sub.status = 'EVALUATED';
      sub.averageScore = evalData.weightedTotal;
    }
    return newEval;
  }

  getLeaderboard(hackathonId: string): LeaderboardEntry[] {
    const subs = this.getSubmissions(hackathonId);
    return subs
      .map((s, index) => ({
        rank: index + 1,
        teamId: s.teamId,
        teamName: s.teamName,
        projectTitle: s.title,
        trackTitle: s.trackTitle,
        totalScore: s.averageScore || 8.5,
        prizeWon: index === 0 ? '$35,000 Grand Prize' : index === 1 ? '$15,000 Runner Up' : undefined,
        demoUrl: s.demoUrl,
        repoUrl: s.repoUrl
      }))
      .sort((a, b) => b.totalScore - a.totalScore)
      .map((entry, idx) => ({ ...entry, rank: idx + 1 }));
  }

  getCommunities(): Community[] {
    return this.db.communities;
  }

  getCommunityById(id: string): Community | undefined {
    return this.db.communities.find(c => c.id === id || c.handle === id);
  }

  getCertificates(): Certificate[] {
    return this.db.certificates;
  }

  getCertificateById(id: string): Certificate | undefined {
    return this.db.certificates.find(c => c.id === id || c.certificateNumber === id);
  }

  getNotifications(): InAppNotification[] {
    return this.db.notifications;
  }

  markNotificationsAsRead(): void {
    this.db.notifications.forEach(n => { n.read = true; });
  }
}

// Global persistence across hot reloads in Next.js development
const globalForDb = global as unknown as { gatherDb?: DatabaseManager };
export const db = globalForDb.gatherDb || new DatabaseManager();
if (process.env.NODE_ENV !== 'production') globalForDb.gatherDb = db;
