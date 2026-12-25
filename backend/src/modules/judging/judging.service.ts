import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { SubmitEvaluationDto } from './dto/submit-evaluation.dto';
import { SubmissionStatus } from '@prisma/client';

@Injectable()
export class JudgingService {
  private static memoryEvaluations: any[] = [
    {
      id: 'eval-1',
      submissionId: 'sub-sentinel-ai',
      judgeId: 'jdg-1',
      judgeName: 'Maya Lin',
      scores: {
        'crit-innovation': 9,
        'crit-execution': 10,
        'crit-ux': 9,
        'crit-presentation': 10,
      },
      weightedTotal: 9.5,
      privateNotes: 'Exceptional sandbox reproduction. Real enterprise value.',
      publicFeedback: 'Brilliant demonstration of closed-loop verification.',
      evaluatedAt: '2026-11-08 04:15 PM',
    },
  ];

  constructor(private prisma: PrismaService) {}

  async submitEvaluation(judgeId: string, dto: SubmitEvaluationDto) {
    if (this.prisma.isConnected) {
      const evaluation = await this.prisma.judgeEvaluation.upsert({
        where: {
          submissionId_judgeId: {
            submissionId: dto.submissionId,
            judgeId,
          },
        },
        update: {
          scores: dto.scores,
          weightedTotal: dto.weightedTotal,
          privateNotes: dto.privateNotes,
          publicFeedback: dto.publicFeedback,
        },
        create: {
          submissionId: dto.submissionId,
          judgeId,
          scores: dto.scores,
          weightedTotal: dto.weightedTotal,
          privateNotes: dto.privateNotes,
          publicFeedback: dto.publicFeedback,
        },
      });

      // Update submission average
      await this.prisma.submission.update({
        where: { id: dto.submissionId },
        data: {
          status: SubmissionStatus.EVALUATED,
          averageScore: dto.weightedTotal,
        },
      });

      return evaluation;
    }

    const newEval = {
      id: `eval-${Date.now()}`,
      submissionId: dto.submissionId,
      judgeId,
      judgeName: dto.judgeName || 'Gather Judge',
      scores: dto.scores,
      weightedTotal: dto.weightedTotal,
      privateNotes: dto.privateNotes || '',
      publicFeedback: dto.publicFeedback || '',
      evaluatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    JudgingService.memoryEvaluations.push(newEval);
    return newEval;
  }

  async getEvaluations(submissionId?: string) {
    if (this.prisma.isConnected) {
      const where: any = {};
      if (submissionId) where.submissionId = submissionId;
      return this.prisma.judgeEvaluation.findMany({
        where,
        include: { judge: { select: { id: true, name: true, avatar: true } } },
      });
    }

    if (submissionId) {
      return JudgingService.memoryEvaluations.filter((e) => e.submissionId === submissionId);
    }
    return JudgingService.memoryEvaluations;
  }
}
