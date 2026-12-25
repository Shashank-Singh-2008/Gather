import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { NotificationType } from '@prisma/client';

@Injectable()
export class NotificationsService {
  private static memoryNotifications: any[] = [
    {
      id: 'notif-1',
      userId: 'usr_shashank',
      title: 'Registration Confirmed',
      message: 'Your Full Pro Pass for Global AI Builders Summit 2026 is confirmed. Check your digital ticket.',
      type: 'TICKET',
      read: false,
      createdAt: '2 hours ago',
      actionUrl: '/tickets/tkt-ai-994827',
    },
    {
      id: 'notif-2',
      userId: 'usr_shashank',
      title: 'Hackathon Judging Underway',
      message: 'Global Autonomous Agent Hackathon has moved to the evaluation phase. 42 submissions received.',
      type: 'HACKATHON',
      read: true,
      createdAt: 'Yesterday',
      actionUrl: '/judge/evaluations',
    },
  ];

  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    if (this.prisma.isConnected) {
      const notifs = await this.prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      });
      return notifs.map((n) => ({
        id: n.id,
        userId: n.userId,
        title: n.title,
        message: n.message,
        type: n.type,
        read: n.read,
        createdAt: n.createdAt.toISOString().split('T')[0],
        actionUrl: n.actionUrl || undefined,
      }));
    }

    return NotificationsService.memoryNotifications;
  }

  async markAllRead(userId: string) {
    if (this.prisma.isConnected) {
      await this.prisma.notification.updateMany({
        where: { userId, read: false },
        data: { read: true },
      });
      return { success: true, message: 'All notifications marked as read' };
    }

    NotificationsService.memoryNotifications.forEach((n) => {
      n.read = true;
    });
    return { success: true, message: 'All notifications marked as read' };
  }

  async create(data: {
    userId: string;
    title: string;
    message: string;
    type?: NotificationType;
    actionUrl?: string;
  }) {
    if (this.prisma.isConnected) {
      return this.prisma.notification.create({
        data: {
          userId: data.userId,
          title: data.title,
          message: data.message,
          type: data.type || NotificationType.SYSTEM,
          actionUrl: data.actionUrl,
        },
      });
    }

    const notif = {
      id: `notif-${Date.now()}`,
      userId: data.userId,
      title: data.title,
      message: data.message,
      type: data.type || 'SYSTEM',
      read: false,
      createdAt: 'Just now',
      actionUrl: data.actionUrl,
    };
    NotificationsService.memoryNotifications.unshift(notif);
    return notif;
  }
}
