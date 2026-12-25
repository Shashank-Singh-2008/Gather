import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { RedisService } from '../../core/redis/redis.service';
import { MailService } from '../../core/mail/mail.service';
import { EventsGateway } from '../../core/websocket/events.gateway';
import { CreateRegistrationDto } from './dto/create-registration.dto';
import { RegistrationStatus, CheckInStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class RegistrationsService {
  private readonly logger = new Logger(RegistrationsService.name);

  // In-memory fallback dataset for offline development
  private static memoryRegistrations: any[] = [
    {
      id: 'reg-001',
      eventId: 'evt-ai-summit-2026',
      eventTitle: 'Global AI Builders Summit 2026',
      eventDate: 'Oct 24, 2026',
      eventLocation: 'The Leela Palace, Bengaluru',
      userId: 'usr_shashank',
      userName: 'Shashank Singh',
      userEmail: 'shashank@gather.build',
      ticketTierId: 'tkt-pro-summit',
      ticketTierName: 'Full Pro Pass',
      pricePaid: 2499,
      status: 'CONFIRMED',
      checkInStatus: 'CHECKED_IN',
      checkInTime: '2026-10-24 08:45 AM IST',
      qrCodeToken: 'GATH-TKT-AI-994827',
      ticketId: 'tkt-ai-994827',
      registeredAt: '2026-08-14',
    },
    {
      id: 'reg-002',
      eventId: 'evt-react-next-conf',
      eventTitle: 'React & Next.js Core Meetup',
      eventDate: 'Nov 07, 2026',
      eventLocation: 'Hasura Tech Hub, Indiranagar',
      userId: 'usr_shashank',
      userName: 'Shashank Singh',
      userEmail: 'shashank@gather.build',
      ticketTierId: 'tkt-react-free',
      ticketTierName: 'In-Person Pass',
      pricePaid: 0,
      status: 'CONFIRMED',
      checkInStatus: 'NOT_CHECKED_IN',
      qrCodeToken: 'GATH-TKT-REACT-112049',
      ticketId: 'tkt-react-112049',
      registeredAt: '2026-08-20',
    },
  ];

  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
    private mailService: MailService,
    private wsGateway: EventsGateway,
  ) {}

  async create(userId: string, dto: CreateRegistrationDto) {
    const lockKey = `ticket-reserve:${dto.ticketTierId}`;
    const acquired = await this.redis.acquireLock(lockKey, 10);
    if (!acquired) {
      throw new ConflictException('High ticket demand in progress. Please retry in a few seconds.');
    }

    try {
      const ticketNum = Math.floor(100000 + Math.random() * 900000);
      const ticketId = `tkt-${ticketNum}`;
      const qrCodeToken = `GATH-${ticketId.toUpperCase()}`;

      if (this.prisma.isConnected) {
        // Concurrency-safe atomic check and increment
        const registration = await this.prisma.$transaction(async (tx) => {
          const tier = await tx.eventTicket.findUnique({
            where: { id: dto.ticketTierId },
            include: { event: true },
          });

          if (!tier) {
            throw new NotFoundException('Selected ticket tier does not exist.');
          }

          if (tier.sold >= tier.available) {
            throw new BadRequestException('This ticket tier is sold out.');
          }

          // Check duplicate registration
          const existing = await tx.registration.findFirst({
            where: {
              eventId: dto.eventId,
              userId,
              status: RegistrationStatus.CONFIRMED,
            },
          });

          if (existing) {
            throw new ConflictException('You are already registered for this event.');
          }

          // Update inventory
          await tx.eventTicket.update({
            where: { id: tier.id },
            data: { sold: { increment: 1 } },
          });

          await tx.event.update({
            where: { id: tier.eventId },
            data: { registeredCount: { increment: 1 } },
          });

          return tx.registration.create({
            data: {
              eventId: dto.eventId,
              ticketTierId: dto.ticketTierId,
              userId,
              userName: dto.userName || 'Verified Attendee',
              userEmail: dto.userEmail || 'attendee@gather.build',
              pricePaid: dto.price ?? tier.price,
              status: RegistrationStatus.CONFIRMED,
              checkInStatus: CheckInStatus.NOT_CHECKED_IN,
              qrCodeToken,
              ticketId,
              formAnswers: dto.formAnswers || {},
            },
            include: {
              event: true,
              ticketTier: true,
            },
          });
        });

        // Trigger async notification & email
        this.mailService.sendRegistrationConfirmation(
          registration.userEmail,
          registration.userName,
          registration.event.title,
          registration.ticketId,
          registration.qrCodeToken,
        ).catch(() => {});

        return {
          id: registration.id,
          eventId: registration.eventId,
          eventTitle: registration.event.title,
          eventDate: registration.event.date,
          eventLocation: registration.event.venueName || registration.event.location,
          userId: registration.userId,
          userName: registration.userName,
          userEmail: registration.userEmail,
          ticketTierId: registration.ticketTierId,
          ticketTierName: registration.ticketTier.name,
          pricePaid: registration.pricePaid,
          status: registration.status,
          checkInStatus: registration.checkInStatus,
          qrCodeToken: registration.qrCodeToken,
          ticketId: registration.ticketId,
          registeredAt: registration.registeredAt.toISOString().split('T')[0],
        };
      }

      // In-memory fallback
      const reg = {
        id: `reg-${Date.now()}`,
        eventId: dto.eventId,
        eventTitle: 'Event Registration',
        eventDate: 'Upcoming',
        eventLocation: 'Venue Station',
        userId,
        userName: dto.userName || 'Shashank Singh',
        userEmail: dto.userEmail || 'shashank@gather.build',
        ticketTierId: dto.ticketTierId,
        ticketTierName: 'General Admission',
        pricePaid: dto.price || 0,
        status: 'CONFIRMED',
        checkInStatus: 'NOT_CHECKED_IN',
        qrCodeToken,
        ticketId,
        registeredAt: new Date().toISOString().split('T')[0],
      };

      RegistrationsService.memoryRegistrations.unshift(reg);
      return reg;
    } finally {
      await this.redis.releaseLock(lockKey);
    }
  }

  async findByTicketId(ticketId: string) {
    if (this.prisma.isConnected) {
      const reg = await this.prisma.registration.findFirst({
        where: {
          OR: [
            { ticketId: { equals: ticketId, mode: 'insensitive' } },
            { qrCodeToken: { equals: ticketId, mode: 'insensitive' } },
          ],
        },
        include: {
          event: true,
          ticketTier: true,
        },
      });

      if (!reg) throw new NotFoundException('Ticket not found.');

      return {
        id: reg.id,
        eventId: reg.eventId,
        eventTitle: reg.event.title,
        eventDate: reg.event.date,
        eventLocation: reg.event.venueName || reg.event.location,
        userId: reg.userId,
        userName: reg.userName,
        userEmail: reg.userEmail,
        ticketTierId: reg.ticketTierId,
        ticketTierName: reg.ticketTier.name,
        pricePaid: reg.pricePaid,
        status: reg.status,
        checkInStatus: reg.checkInStatus,
        checkInTime: reg.checkInTime,
        qrCodeToken: reg.qrCodeToken,
        ticketId: reg.ticketId,
        registeredAt: reg.registeredAt.toISOString().split('T')[0],
      };
    }

    const reg = RegistrationsService.memoryRegistrations.find(
      (r) =>
        r.ticketId.toLowerCase() === ticketId.toLowerCase() ||
        r.qrCodeToken.toLowerCase() === ticketId.toLowerCase(),
    );
    if (!reg) throw new NotFoundException('Ticket not found');
    return reg;
  }

  async findAll(ticketId?: string) {
    if (ticketId) {
      return this.findByTicketId(ticketId);
    }

    if (this.prisma.isConnected) {
      const regs = await this.prisma.registration.findMany({
        include: { event: true, ticketTier: true },
        orderBy: { registeredAt: 'desc' },
      });
      return regs.map((reg) => ({
        id: reg.id,
        eventId: reg.eventId,
        eventTitle: reg.event.title,
        eventDate: reg.event.date,
        eventLocation: reg.event.venueName || reg.event.location,
        userId: reg.userId,
        userName: reg.userName,
        userEmail: reg.userEmail,
        ticketTierId: reg.ticketTierId,
        ticketTierName: reg.ticketTier.name,
        pricePaid: reg.pricePaid,
        status: reg.status,
        checkInStatus: reg.checkInStatus,
        checkInTime: reg.checkInTime,
        qrCodeToken: reg.qrCodeToken,
        ticketId: reg.ticketId,
        registeredAt: reg.registeredAt.toISOString().split('T')[0],
      }));
    }

    return RegistrationsService.memoryRegistrations;
  }

  async findMyRegistrations(userId: string) {
    if (this.prisma.isConnected) {
      const regs = await this.prisma.registration.findMany({
        where: { userId },
        include: { event: true, ticketTier: true },
        orderBy: { registeredAt: 'desc' },
      });
      return regs.map((reg) => ({
        id: reg.id,
        eventId: reg.eventId,
        eventTitle: reg.event.title,
        eventDate: reg.event.date,
        eventLocation: reg.event.venueName || reg.event.location,
        userId: reg.userId,
        userName: reg.userName,
        userEmail: reg.userEmail,
        ticketTierId: reg.ticketTierId,
        ticketTierName: reg.ticketTier.name,
        pricePaid: reg.pricePaid,
        status: reg.status,
        checkInStatus: reg.checkInStatus,
        checkInTime: reg.checkInTime,
        qrCodeToken: reg.qrCodeToken,
        ticketId: reg.ticketId,
        registeredAt: reg.registeredAt.toISOString().split('T')[0],
      }));
    }

    return RegistrationsService.memoryRegistrations.filter((r) => r.userId === userId);
  }

  async checkInTicket(tokenOrId: string, scannedByUserId?: string) {
    const term = tokenOrId.trim();

    if (this.prisma.isConnected) {
      const reg = await this.prisma.registration.findFirst({
        where: {
          OR: [
            { ticketId: { equals: term, mode: 'insensitive' } },
            { qrCodeToken: { equals: term, mode: 'insensitive' } },
          ],
        },
        include: { event: true, ticketTier: true },
      });

      if (!reg) {
        return { success: false, message: 'Invalid Ticket QR Token or Ticket ID not found.' };
      }

      if (reg.checkInStatus === CheckInStatus.CHECKED_IN) {
        return {
          success: false,
          message: `Already checked in at ${reg.checkInTime || 'earlier today'}.`,
          registration: reg,
        };
      }

      const checkInTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' IST';

      const updated = await this.prisma.registration.update({
        where: { id: reg.id },
        data: {
          checkInStatus: CheckInStatus.CHECKED_IN,
          checkInTime,
          checkIns: {
            create: {
              eventId: reg.eventId,
              scannedByUserId,
            },
          },
        },
        include: { event: true, ticketTier: true },
      });

      // Broadcast real-time update
      const totalChecked = await this.prisma.registration.count({
        where: { eventId: reg.eventId, checkInStatus: CheckInStatus.CHECKED_IN },
      });
      this.wsGateway.broadcastCheckInUpdate(reg.eventId, totalChecked);

      return {
        success: true,
        message: `Successfully verified and checked in ${updated.userName}!`,
        registration: updated,
      };
    }

    // In-memory fallback
    const reg = RegistrationsService.memoryRegistrations.find(
      (r) =>
        r.ticketId.toLowerCase() === term.toLowerCase() ||
        r.qrCodeToken.toLowerCase() === term.toLowerCase(),
    );

    if (!reg) {
      return { success: false, message: 'Invalid Ticket QR Token or Ticket ID not found.' };
    }

    if (reg.checkInStatus === 'CHECKED_IN') {
      return {
        success: false,
        message: `Already checked in at ${reg.checkInTime || 'earlier today'}.`,
        registration: reg,
      };
    }

    reg.checkInStatus = 'CHECKED_IN';
    reg.checkInTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' IST';

    return {
      success: true,
      message: `Successfully verified and checked in ${reg.userName}!`,
      registration: reg,
    };
  }
}
