import { Test, TestingModule } from '@nestjs/testing';
import { RegistrationsService } from './registrations.service';
import { PrismaService } from '../../core/database/prisma.service';
import { RedisService } from '../../core/redis/redis.service';
import { MailService } from '../../core/mail/mail.service';
import { EventsGateway } from '../../core/websocket/events.gateway';
import { ConflictException } from '@nestjs/common';

describe('RegistrationsService', () => {
  let service: RegistrationsService;
  let redis: RedisService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RegistrationsService,
        {
          provide: PrismaService,
          useValue: { isConnected: false },
        },
        {
          provide: RedisService,
          useValue: {
            acquireLock: jest.fn().mockResolvedValue(true),
            releaseLock: jest.fn().mockResolvedValue(undefined),
          },
        },
        {
          provide: MailService,
          useValue: {
            sendRegistrationConfirmation: jest.fn().mockResolvedValue(true),
          },
        },
        {
          provide: EventsGateway,
          useValue: {
            broadcastCheckInUpdate: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<RegistrationsService>(RegistrationsService);
    redis = module.get<RedisService>(RedisService);
  });

  it('should create registration with QR code and lock release', async () => {
    const reg = await service.create('usr-test', {
      eventId: 'evt-ai-summit-2026',
      ticketTierId: 'tkt-free-pass',
      userName: 'Alice Builder',
      userEmail: 'alice@gather.build',
      price: 0,
    });

    expect(reg).toBeDefined();
    expect(reg.ticketId).toMatch(/^tkt-\d+/);
    expect(reg.qrCodeToken).toContain('GATH-TKT-');
    expect(redis.acquireLock).toHaveBeenCalled();
    expect(redis.releaseLock).toHaveBeenCalled();
  });

  it('should reject registration if concurrent reservation lock fails', async () => {
    jest.spyOn(redis, 'acquireLock').mockResolvedValueOnce(false);

    await expect(
      service.create('usr-test-2', {
        eventId: 'evt-ai-summit-2026',
        ticketTierId: 'tkt-free-pass',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('should successfully check in valid ticket and reject duplicate check-in', async () => {
    const checkInFirst = await service.checkInTicket('GATH-TKT-REACT-112049');
    expect(checkInFirst.success).toBe(true);

    const checkInSecond = await service.checkInTicket('GATH-TKT-REACT-112049');
    expect(checkInSecond.success).toBe(false);
    expect(checkInSecond.message).toContain('Already checked in');
  });
});
