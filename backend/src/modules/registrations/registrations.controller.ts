import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RegistrationsService } from './registrations.service';
import { CreateRegistrationDto } from './dto/create-registration.dto';
import { CheckInDto } from './dto/check-in.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('registrations')
@Controller('registrations')
export class RegistrationsController {
  constructor(private registrationsService: RegistrationsService) {}

  @Post()
  @ApiOperation({ summary: 'Register for an event ticket with concurrency protection' })
  async create(
    @Body() dto: CreateRegistrationDto,
    @CurrentUser('id') userId?: string,
  ) {
    const uid = userId || 'usr_shashank';
    return this.registrationsService.create(uid, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get registrations or query by ticketId/token' })
  async findAll(@Query('ticketId') ticketId?: string) {
    return this.registrationsService.findAll(ticketId);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my registered event passes' })
  async findMyRegistrations(@CurrentUser('id') userId: string) {
    return this.registrationsService.findMyRegistrations(userId);
  }

  @Post('checkin')
  @ApiOperation({ summary: 'Verify ticket QR token or ID and perform check-in' })
  async checkIn(
    @Body() dto: CheckInDto,
    @CurrentUser('id') scannedByUserId?: string,
  ) {
    return this.registrationsService.checkInTicket(dto.tokenOrId, scannedByUserId);
  }
}
