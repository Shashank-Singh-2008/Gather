import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { HackathonsService } from './hackathons.service';
import { CreateHackathonDto } from './dto/create-hackathon.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('hackathons')
@Controller('hackathons')
export class HackathonsController {
  constructor(private hackathonsService: HackathonsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new hackathon' })
  async create(@CurrentUser('id') userId: string, @Body() dto: CreateHackathonDto) {
    return this.hackathonsService.create(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all hackathons' })
  async findAll() {
    return this.hackathonsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get hackathon details by ID or slug' })
  async findOne(@Param('id') id: string) {
    return this.hackathonsService.findOne(id);
  }

  @Get(':id/leaderboard')
  @ApiOperation({ summary: 'Get live hackathon leaderboard rankings' })
  async getLeaderboard(@Param('id') id: string) {
    return this.hackathonsService.getLeaderboard(id);
  }
}
