import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { RedisService } from '../../core/redis/redis.service';
import { CreateHackathonDto } from './dto/create-hackathon.dto';
import { HackathonStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class HackathonsService {
  private static memoryHackathons: any[] = [
    {
      id: 'hack-autonomous-agents-2026',
      title: 'Global Autonomous Agent Hackathon 2026',
      slug: 'global-autonomous-agent-hackathon-2026',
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
          iconName: 'Terminal',
        },
        {
          id: 'trk-fintech',
          title: 'Agentic Finance & Risk Auditing',
          description: 'Autonomous financial modeling, compliance verification, and fraud detection systems.',
          prizePool: '$25,000',
          iconName: 'ShieldAlert',
        },
      ],
      problemStatements: [
        {
          id: 'prob-1',
          title: 'Zero-Context Codebase Understanding & Automated PR Generation',
          trackId: 'trk-devtools',
          difficulty: 'Advanced',
          description: 'Design an agent that can ingest an unfamiliar 500,000+ line repository and issue a minimal PR.',
          deliverables: ['GitHub Repository', 'Live Demo'],
        },
      ],
      rubric: [
        { id: 'crit-innovation', name: 'Innovation & Originality', description: 'Novelty of approach', weight: 30, maxScore: 10 },
        { id: 'crit-execution', name: 'Technical Execution & Architecture', description: 'Code quality and latency', weight: 30, maxScore: 10 },
        { id: 'crit-ux', name: 'User Experience & Polish', description: 'Ease of deployment', weight: 20, maxScore: 10 },
        { id: 'crit-presentation', name: 'Pitch & Demonstration', description: 'Clarity of the problem', weight: 20, maxScore: 10 },
      ],
      sponsors: [
        { name: 'Google Cloud Vertex', tier: 'Title Partner', logo: 'https://images.unsplash.com/photo-1572021335469-31706a17aaef?auto=format&fit=crop&w=120&q=80' },
      ],
      judges: [
        { id: 'jdg-1', name: 'Maya Lin', title: 'Partner', company: 'Benchmark Capital', avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=160&q=80' },
      ],
      rules: ['All code must be authored during the 48-hour window.'],
      registeredTeamsCount: 148,
      submissionsCount: 42,
    },
  ];

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  async create(userId: string, dto: CreateHackathonDto) {
    const slug = dto.slug || dto.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    if (this.prisma.isConnected) {
      return this.prisma.hackathon.create({
        data: {
          title: dto.title,
          slug,
          tagline: dto.tagline || '48-hour builder sprint',
          description: dto.description,
          bannerImage: dto.bannerImage || 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
          prizePool: dto.prizePool || '$50,000',
          registrationDeadline: dto.registrationDeadline,
          startDate: dto.startDate,
          endDate: dto.endDate,
          teamSizeMin: dto.teamSizeMin || 1,
          teamSizeMax: dto.teamSizeMax || 4,
          organizerId: userId,
          rules: dto.rules || [],
          judgingRubric: (dto.rubric as any) || [],
          tracks: {
            create: (dto.tracks || [
              {
                title: 'General Innovation',
                description: 'Open track for high-impact software systems',
                prizePool: '$10,000',
              },
            ]).map((t) => ({
              title: t.title,
              description: t.description,
              prizePool: t.prizePool,
              iconName: t.iconName || 'Terminal',
            })),
          },
        },
        include: { tracks: true },
      });
    }

    const memHack = {
      id: `hack-${uuidv4().slice(0, 8)}`,
      title: dto.title,
      slug,
      tagline: dto.tagline || '',
      description: dto.description,
      bannerImage: dto.bannerImage || 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
      prizePool: dto.prizePool || '$50,000',
      mode: 'ONLINE',
      status: 'LIVE',
      registrationDeadline: dto.registrationDeadline,
      startDate: dto.startDate,
      endDate: dto.endDate,
      teamSizeMin: dto.teamSizeMin || 1,
      teamSizeMax: dto.teamSizeMax || 4,
      tracks: dto.tracks || [],
      problemStatements: [],
      rubric: dto.rubric || [],
      rules: dto.rules || [],
      registeredTeamsCount: 0,
      submissionsCount: 0,
    };
    HackathonsService.memoryHackathons.unshift(memHack);
    return memHack;
  }

  async findAll() {
    if (this.prisma.isConnected) {
      return this.prisma.hackathon.findMany({
        include: { tracks: true, problemStatements: true },
      });
    }
    return HackathonsService.memoryHackathons;
  }

  async findOne(idOrSlug: string) {
    if (this.prisma.isConnected) {
      const hack = await this.prisma.hackathon.findFirst({
        where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
        include: { tracks: true, problemStatements: true },
      });
      if (!hack) throw new NotFoundException('Hackathon not found');
      return {
        ...hack,
        organizerName: 'Gather Labs & AI Frontier Fund',
        organizerAvatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=120&q=80',
        rubric: (hack.judgingRubric as any) || [],
        sponsors: (hack.sponsors as any) || [],
        judges: (hack.judgesList as any) || [
          { id: 'jdg-1', name: 'Maya Lin', title: 'Partner', company: 'Benchmark Capital', avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=160&q=80' },
        ],
      };
    }

    const found = HackathonsService.memoryHackathons.find((h) => h.id === idOrSlug || h.slug === idOrSlug);
    if (!found) return HackathonsService.memoryHackathons[0];
    return found;
  }

  async getLeaderboard(hackathonId: string) {
    if (this.prisma.isConnected) {
      const submissions = await this.prisma.submission.findMany({
        where: { hackathonId },
        include: { team: true, track: true },
        orderBy: { averageScore: 'desc' },
      });

      return submissions.map((s, index) => ({
        rank: index + 1,
        teamId: s.teamId,
        teamName: s.team.name,
        projectTitle: s.title,
        trackTitle: s.track.title,
        totalScore: s.averageScore || 8.5,
        prizeWon: index === 0 ? '$35,000 Grand Prize' : index === 1 ? '$15,000 Runner Up' : undefined,
        demoUrl: s.demoUrl || '',
        repoUrl: s.repoUrl,
      }));
    }

    // In-memory fallback
    return [
      {
        rank: 1,
        teamId: 'team-sentinel',
        teamName: 'Sentinel Systems',
        projectTitle: 'Sentinel: Self-Healing CI/CD Agent Swarm',
        trackTitle: 'Developer Experience & Autonomous Agents',
        totalScore: 9.5,
        prizeWon: '$35,000 Grand Prize',
        demoUrl: 'https://sentinel-agent.vercel.app',
        repoUrl: 'https://github.com/gather-demo/sentinel-agent',
      },
      {
        rank: 2,
        teamId: 'team-flow',
        teamName: 'AuditFlow Core',
        projectTitle: 'AuditFlow: Real-Time Smart Contract Formal Verification',
        trackTitle: 'Agentic Finance & Risk Auditing',
        totalScore: 8.8,
        prizeWon: '$15,000 Runner Up',
        demoUrl: 'https://audit-flow.dev',
        repoUrl: 'https://github.com/gather-demo/audit-flow',
      },
    ];
  }
}
