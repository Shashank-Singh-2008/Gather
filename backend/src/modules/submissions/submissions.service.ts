import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { SubmissionStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class SubmissionsService {
  private static memorySubmissions: any[] = [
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
      description: 'Sentinel continuously monitors failed GitHub Actions and Kubernetes pod crashes.',
      challenges: 'Ensuring zero hallucination in complex monorepos with circular dependencies.',
      techStack: ['TypeScript', 'Rust', 'Docker', 'Claude 3.5 Sonnet', 'Tree-sitter', 'Next.js'],
      screenshots: [
        'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=800&q=80',
      ],
      submittedAt: '2026-11-08 11:30 AM',
      status: 'EVALUATED',
      averageScore: 9.4,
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
      description: 'AuditFlow combines LLM semantic invariant generation with SMT solvers.',
      challenges: 'Balancing solver timeout limits with exhaustive path exploration.',
      techStack: ['Rust', 'Solidity', 'Z3 Theorem Prover', 'Python'],
      screenshots: ['https://images.unsplash.com/photo-1642543492481-44e81e3914a7?auto=format&fit=crop&w=800&q=80'],
      submittedAt: '2026-11-08 10:15 AM',
      status: 'UNDER_REVIEW',
      averageScore: 8.8,
    },
  ];

  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateSubmissionDto) {
    if (this.prisma.isConnected) {
      // Find team or auto-create single-member team if not provided
      let teamId = dto.teamId;
      if (!teamId) {
        const team = await this.prisma.team.create({
          data: {
            hackathonId: dto.hackathonId,
            name: dto.teamName || `${dto.title} Team`,
            inviteCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
            leadId: userId,
            trackId: dto.trackId,
            members: { create: { userId, role: 'Lead' } },
          },
        });
        teamId = team.id;
      }

      // Check track
      let trackId = dto.trackId;
      if (!trackId) {
        const firstTrack = await this.prisma.hackathonTrack.findFirst({
          where: { hackathonId: dto.hackathonId },
        });
        trackId = firstTrack?.id || '';
      }

      const submission = await this.prisma.submission.create({
        data: {
          hackathonId: dto.hackathonId,
          teamId,
          trackId: trackId || undefined as any,
          title: dto.title,
          tagline: dto.tagline,
          repoUrl: dto.repoUrl,
          demoUrl: dto.demoUrl,
          videoUrl: dto.videoUrl,
          pitchDeckUrl: dto.pitchDeckUrl,
          description: dto.description,
          challenges: dto.challenges,
          techStack: dto.techStack || ['TypeScript'],
          screenshots: dto.screenshots || [],
          status: SubmissionStatus.SUBMITTED,
        },
        include: {
          hackathon: true,
          team: true,
          track: true,
        },
      });

      await this.prisma.hackathon.update({
        where: { id: dto.hackathonId },
        data: { submissionsCount: { increment: 1 } },
      });

      return submission;
    }

    // In-memory fallback
    const memSub = {
      id: `sub-${uuidv4().slice(0, 8)}`,
      hackathonId: dto.hackathonId,
      hackathonTitle: 'Hackathon Project',
      teamId: dto.teamId || `team-${Date.now()}`,
      teamName: dto.teamName || 'Builder Swarm',
      title: dto.title,
      tagline: dto.tagline || 'Next-gen autonomous agent tool',
      trackId: dto.trackId || 'trk-devtools',
      trackTitle: 'Developer Experience & Autonomous Agents',
      repoUrl: dto.repoUrl,
      demoUrl: dto.demoUrl || '',
      videoUrl: dto.videoUrl || '',
      pitchDeckUrl: dto.pitchDeckUrl || '',
      description: dto.description || '',
      challenges: dto.challenges || '',
      techStack: dto.techStack || ['TypeScript', 'Next.js'],
      screenshots: dto.screenshots || ['https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80'],
      submittedAt: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'SUBMITTED',
      averageScore: 0,
    };
    SubmissionsService.memorySubmissions.unshift(memSub);
    return memSub;
  }

  async findAll(hackathonId?: string) {
    if (this.prisma.isConnected) {
      const where: any = {};
      if (hackathonId) where.hackathonId = hackathonId;

      const submissions = await this.prisma.submission.findMany({
        where,
        include: { hackathon: true, team: true, track: true },
        orderBy: { submittedAt: 'desc' },
      });

      return submissions.map((s) => ({
        ...s,
        hackathonTitle: s.hackathon.title,
        teamName: s.team.name,
        trackTitle: s.track?.title || 'General',
      }));
    }

    if (hackathonId) {
      return SubmissionsService.memorySubmissions.filter((s) => s.hackathonId === hackathonId);
    }
    return SubmissionsService.memorySubmissions;
  }

  async findOne(id: string) {
    if (this.prisma.isConnected) {
      const sub = await this.prisma.submission.findUnique({
        where: { id },
        include: { hackathon: true, team: true, track: true, evaluations: true },
      });
      if (!sub) throw new NotFoundException('Submission not found');
      return sub;
    }

    const sub = SubmissionsService.memorySubmissions.find((s) => s.id === id);
    if (!sub) throw new NotFoundException('Submission not found');
    return sub;
  }

  async update(id: string, userId: string, dto: any) {
    if (this.prisma.isConnected) {
      const sub = await this.prisma.submission.findUnique({
        where: { id },
        include: { team: true },
      });
      if (!sub) throw new NotFoundException('Submission not found');
      if (sub.team.leadId !== userId) {
        throw new BadRequestException('Only the team lead can modify the submission.');
      }
      return this.prisma.submission.update({ where: { id }, data: dto });
    }
    const sub = SubmissionsService.memorySubmissions.find((s) => s.id === id);
    if (sub) Object.assign(sub, dto);
    return sub;
  }
}
