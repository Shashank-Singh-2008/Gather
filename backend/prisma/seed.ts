import { PrismaClient, UserRole, EventMode, EventStatus, TicketStatus, RegistrationStatus, CheckInStatus, HackathonStatus, SubmissionStatus, CertificateType, NotificationType } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Gather database seeding...');

  // Passwords
  const salt = await bcrypt.genSalt(10);
  const commonPasswordHash = await bcrypt.hash('GatherPass2026!', salt);

  // 1. Users
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@gather.build' },
    update: {},
    create: {
      email: 'admin@gather.build',
      passwordHash: commonPasswordHash,
      name: 'Gather Super Admin',
      username: 'gather_admin',
      role: UserRole.ADMIN,
      bio: 'Platform Root Administrator and Security Officer',
      location: 'Bengaluru, India',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      skills: ['Security', 'PostgreSQL', 'DevOps', 'Distributed Systems']
    }
  });

  const organizerUser = await prisma.user.upsert({
    where: { email: 'shashank@gather.build' },
    update: {},
    create: {
      email: 'shashank@gather.build',
      passwordHash: commonPasswordHash,
      name: 'Shashank Singh',
      username: 'shashank',
      role: UserRole.ORGANIZER,
      bio: 'Product architect & full-stack engineer. Organizing tech meetups and building developer communities.',
      location: 'Bengaluru, India',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      skills: ['TypeScript', 'Next.js', 'Rust', 'PostgreSQL', 'AI Systems'],
      github: 'https://github.com/gather-demo',
      linkedin: 'https://linkedin.com'
    }
  });

  const judgeUser = await prisma.user.upsert({
    where: { email: 'judge@hackathon.org' },
    update: {},
    create: {
      email: 'judge@hackathon.org',
      passwordHash: commonPasswordHash,
      name: 'Dr. Alan Turing',
      username: 'alanturing',
      role: UserRole.JUDGE,
      bio: 'Distinguished Fellow in Algorithmic Game Theory & Distributed AI Systems',
      location: 'Cambridge, UK',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      skills: ['Machine Learning', 'Systems Architecture', 'Formal Verification']
    }
  });

  const participantUser = await prisma.user.upsert({
    where: { email: 'hacker@gather.build' },
    update: {},
    create: {
      email: 'hacker@gather.build',
      passwordHash: commonPasswordHash,
      name: 'Alex Rivera',
      username: 'alex_rivera',
      role: UserRole.PARTICIPANT,
      bio: 'Autonomous systems builder & open-source contributor.',
      location: 'Bengaluru, India',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
      skills: ['React', 'Next.js', 'Python', 'PyTorch']
    }
  });

  console.log('✅ Core users created');

  // 2. Organization
  const org = await prisma.organization.upsert({
    where: { slug: 'bangalore-devs-guild' },
    update: {},
    create: {
      name: 'Bengaluru Developers Guild',
      slug: 'bangalore-devs-guild',
      description: 'India’s most vibrant collective of systems architects, hackers, and open-source contributors.',
      website: 'https://bangaloredevs.org',
      email: 'organizers@bangaloredevs.org',
      logo: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=200&q=80',
      banner: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80'
    }
  });

  await prisma.organizationMember.upsert({
    where: { organizationId_userId: { organizationId: org.id, userId: organizerUser.id } },
    update: {},
    create: {
      organizationId: org.id,
      userId: organizerUser.id,
      role: 'OWNER'
    }
  });

  // 3. Events
  const event1 = await prisma.event.upsert({
    where: { slug: 'global-ai-builders-summit-2026' },
    update: {},
    create: {
      title: 'Global AI Builders Summit 2026',
      slug: 'global-ai-builders-summit-2026',
      tagline: 'Autonomous Agents, Large Reasoning Models & Production Inference',
      description: 'The premier annual gathering of artificial intelligence researchers, production ML engineers, and founders building autonomous multi-agent systems and real-time inference engines. Join 1,200+ engineers for two intensive days of technical deep dives, architectural war stories, and networking.',
      category: 'AI',
      mode: EventMode.IN_PERSON,
      date: 'Oct 24, 2026',
      endDate: 'Oct 25, 2026',
      time: '09:00 AM - 06:00 PM IST',
      location: 'Bengaluru, India',
      venueName: 'The Leela Palace Convention Center',
      address: '23 Old Airport Road, HAL 2nd Stage, Kodihalli, Bengaluru, Karnataka 560008',
      bannerImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
      capacity: 1200,
      registeredCount: 842,
      isFeatured: true,
      status: EventStatus.PUBLISHED,
      organizerId: organizerUser.id,
      organizationId: org.id,
      tags: ['Artificial Intelligence', 'LLMs', 'Multi-Agent', 'Inference', 'Distributed Systems'],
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
      ]
    }
  });

  // Tickets for Event 1
  const freePass = await prisma.eventTicket.create({
    data: {
      eventId: event1.id,
      name: 'Community Pass',
      description: 'Access to keynote sessions, open expo hall, and community stage talks.',
      price: 0,
      available: 500,
      sold: 430,
      perks: ['Main Stage Access', 'Expo Hall Entry', 'Digital Certificate', 'Lunch & Refreshments']
    }
  });

  const proPass = await prisma.eventTicket.create({
    data: {
      eventId: event1.id,
      name: 'Full Pro Pass',
      description: 'Complete all-access pass including hands-on workshops, VIP networking dinner, and speaker lounge.',
      price: 2499,
      available: 300,
      sold: 260,
      perks: ['Hands-on Agent Workshops', 'VIP Speaker Mixer', 'Swag Kit & Hardware Badge', 'Priority Check-in']
    }
  });

  // Speakers for Event 1
  await prisma.eventSpeaker.createMany({
    data: [
      {
        eventId: event1.id,
        name: 'Dr. Aris Thorne',
        role: 'Head of Systems AI',
        company: 'Anthropic Labs',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
        bio: 'Pioneered low-latency reasoning engines for real-time robotic agent coordination.'
      },
      {
        eventId: event1.id,
        name: 'Elena Rostova',
        role: 'Distinguished Engineer',
        company: 'Google DeepMind',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
        bio: 'Leading research on verifiable synthetic data pipelines for code synthesis.'
      }
    ]
  });

  // Schedule for Event 1
  await prisma.eventSchedule.createMany({
    data: [
      {
        eventId: event1.id,
        time: '09:00 AM',
        title: 'Keynote: The Post-Transformer Reasoning Architecture',
        description: 'Architectural breakdown of state-space models and dynamic graph reasoning.'
      },
      {
        eventId: event1.id,
        time: '11:15 AM',
        title: 'Production Multi-Agent Orchestration Patterns',
        description: 'Zero-hallucination agentic handoffs and real-time execution sandboxes.'
      },
      {
        eventId: event1.id,
        time: '02:00 PM',
        title: 'High-Throughput Token Serving & vLLM Optimizations',
        description: 'Hardware-level kernel fusion and KV cache paging at 100k QPS.'
      }
    ]
  });

  // 4. Hackathon
  const hackathon = await prisma.hackathon.upsert({
    where: { slug: 'global-autonomous-agent-hackathon-2026' },
    update: {},
    create: {
      title: 'Global Autonomous Agent Hackathon 2026',
      slug: 'global-autonomous-agent-hackathon-2026',
      tagline: 'Build next-generation autonomous workflows, reasoning swarms, and AI tools',
      description: 'A 48-hour global sprint to design and deploy autonomous AI systems that solve real problems in developer tooling, healthcare, finance, and climate modeling. Compete for $75,000 in cash prizes, cloud credits, and accelerator access.',
      bannerImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
      prizePool: '$75,000',
      mode: EventMode.ONLINE,
      status: HackathonStatus.LIVE,
      registrationDeadline: 'Nov 01, 2026',
      startDate: 'Nov 06, 2026',
      endDate: 'Nov 08, 2026',
      teamSizeMin: 1,
      teamSizeMax: 4,
      organizerId: organizerUser.id,
      organizationId: org.id,
      registeredTeamsCount: 148,
      submissionsCount: 42,
      judgingRubric: [
        { id: 'crit-innovation', name: 'Innovation & Originality', weight: 30, maxScore: 10 },
        { id: 'crit-execution', name: 'Technical Execution & Architecture', weight: 30, maxScore: 10 },
        { id: 'crit-ux', name: 'User Experience & Polish', weight: 20, maxScore: 10 },
        { id: 'crit-presentation', name: 'Pitch & Demonstration', weight: 20, maxScore: 10 }
      ],
      rules: [
        'All code must be authored during the 48-hour hackathon window.',
        'Open-source libraries and public foundation model APIs are allowed and encouraged.',
        'Teams must consist of 1 to 4 members.'
      ]
    }
  });

  // Tracks
  const track1 = await prisma.hackathonTrack.create({
    data: {
      hackathonId: hackathon.id,
      title: 'Developer Experience & Autonomous Agents',
      description: 'Agents that debug, refactor, generate test suites, and orchestrate CI/CD pipelines.',
      prizePool: '$25,000',
      iconName: 'Terminal'
    }
  });

  const track2 = await prisma.hackathonTrack.create({
    data: {
      hackathonId: hackathon.id,
      title: 'Agentic Finance & Risk Auditing',
      description: 'Autonomous financial modeling, compliance verification, and fraud detection systems.',
      prizePool: '$25,000',
      iconName: 'ShieldAlert'
    }
  });

  // Problem Statements
  await prisma.problemStatement.create({
    data: {
      hackathonId: hackathon.id,
      trackId: track1.id,
      title: 'Zero-Context Codebase Understanding & Automated PR Generation',
      difficulty: 'Advanced',
      description: 'Design an agent that can ingest an unfamiliar 500,000+ line repository, reproduce an open issue, write a passing test, and issue a minimal PR without human guidance.',
      deliverables: ['GitHub Repository', 'Live CLI/Web Demo', 'Benchmark report on SWE-bench style tasks']
    }
  });

  // Sample Team & Submission
  const team1 = await prisma.team.create({
    data: {
      hackathonId: hackathon.id,
      name: 'Sentinel Systems',
      inviteCode: 'SENTINEL2026',
      leadId: participantUser.id,
      trackId: track1.id,
      locked: true
    }
  });

  await prisma.teamMember.create({
    data: {
      teamId: team1.id,
      userId: participantUser.id,
      role: 'Lead'
    }
  });

  const sub1 = await prisma.submission.create({
    data: {
      hackathonId: hackathon.id,
      teamId: team1.id,
      trackId: track1.id,
      title: 'Sentinel: Self-Healing CI/CD Agent Swarm',
      tagline: 'Autonomous root-cause diagnosis and deterministic PR patch generation in under 45 seconds.',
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
      status: SubmissionStatus.EVALUATED,
      averageScore: 9.4
    }
  });

  // Evaluation by Judge
  await prisma.judgeEvaluation.create({
    data: {
      submissionId: sub1.id,
      judgeId: judgeUser.id,
      scores: {
        'crit-innovation': 9,
        'crit-execution': 10,
        'crit-ux': 9,
        'crit-presentation': 10
      },
      weightedTotal: 9.5,
      privateNotes: 'Exceptional sandbox reproduction. Real enterprise value and clean code architecture.',
      publicFeedback: 'Brilliant demonstration of closed-loop verification. One of the strongest submissions in this track.'
    }
  });

  // 5. Registrations
  await prisma.registration.create({
    data: {
      eventId: event1.id,
      ticketTierId: proPass.id,
      userId: organizerUser.id,
      userName: organizerUser.name,
      userEmail: organizerUser.email,
      pricePaid: 2499,
      status: RegistrationStatus.CONFIRMED,
      checkInStatus: CheckInStatus.CHECKED_IN,
      checkInTime: '2026-10-24 08:45 AM IST',
      qrCodeToken: 'GATH-TKT-AI-994827',
      ticketId: 'tkt-ai-994827'
    }
  });

  // 6. Certificate
  await prisma.certificate.create({
    data: {
      certificateNumber: 'GATH-CERT-2025-99214',
      recipientName: 'Shashank Singh',
      recipientEmail: 'shashank@gather.build',
      eventName: 'Global AI Builders Summit 2025',
      type: CertificateType.WINNER,
      awardTitle: '1st Place — Agent Systems Track',
      issueDate: 'October 28, 2025',
      issuerName: 'Gather Academic & Industry Board',
      issuerDesignation: 'Executive Director, Gather',
      qrVerificationUrl: 'https://gather.build/certificates/GATH-CERT-2025-99214',
      userId: organizerUser.id,
      eventId: event1.id
    }
  });

  // 7. Notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: organizerUser.id,
        title: 'Registration Confirmed',
        message: 'Your Full Pro Pass for Global AI Builders Summit 2026 is confirmed. Check your digital ticket.',
        type: NotificationType.TICKET,
        read: false,
        actionUrl: '/tickets/tkt-ai-994827'
      },
      {
        userId: organizerUser.id,
        title: 'Hackathon Judging Underway',
        message: 'Global Autonomous Agent Hackathon has moved to the evaluation phase. 42 submissions received.',
        type: NotificationType.HACKATHON,
        read: true,
        actionUrl: '/judge/evaluations'
      }
    ]
  });

  console.log('🎉 Gather database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
