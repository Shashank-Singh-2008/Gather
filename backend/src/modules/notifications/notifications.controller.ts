import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(private notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Get in-app notifications' })
  async findAll(@CurrentUser('id') userId?: string) {
    const uid = userId || 'usr_shashank';
    return this.notificationsService.findAll(uid);
  }

  @Patch('mark-all-read')
  @ApiOperation({ summary: 'Mark all user notifications as read' })
  async markAllRead(@CurrentUser('id') userId?: string) {
    const uid = userId || 'usr_shashank';
    return this.notificationsService.markAllRead(uid);
  }
}
