import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SubmissionsService } from './submissions.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('submissions')
@Controller('submissions')
export class SubmissionsController {
  constructor(private submissionsService: SubmissionsService) {}

  @Post()
  @ApiOperation({ summary: 'Submit hackathon project' })
  async create(
    @Body() dto: CreateSubmissionDto,
    @CurrentUser('id') userId?: string,
  ) {
    const uid = userId || 'usr_shashank';
    return this.submissionsService.create(uid, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List submissions with optional hackathonId filter' })
  async findAll(@Query('hackathonId') hackathonId?: string) {
    return this.submissionsService.findAll(hackathonId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get submission details by ID' })
  async findOne(@Param('id') id: string) {
    return this.submissionsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update project submission' })
  async update(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @Body() dto: any,
  ) {
    return this.submissionsService.update(id, userId, dto);
  }
}
