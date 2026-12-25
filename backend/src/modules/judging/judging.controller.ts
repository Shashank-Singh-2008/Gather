import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JudgingService } from './judging.service';
import { SubmitEvaluationDto } from './dto/submit-evaluation.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('judging')
@Controller('judging')
export class JudgingController {
  constructor(private judgingService: JudgingService) {}

  @Post()
  @ApiOperation({ summary: 'Submit rubric evaluation for hackathon project' })
  async submitEvaluation(
    @Body() dto: SubmitEvaluationDto,
    @CurrentUser('id') userId?: string,
  ) {
    const judgeId = userId || 'jdg-1';
    return this.judgingService.submitEvaluation(judgeId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get submitted evaluations with optional submissionId filter' })
  async getEvaluations(@Query('submissionId') submissionId?: string) {
    return this.judgingService.getEvaluations(submissionId);
  }
}
