import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../../core/database/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { MailService } from '../../core/mail/mail.service';
import { UserRole } from '@prisma/client';
import { UnauthorizedException } from '@nestjs/common';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: {
            isConnected: false,
            user: {
              findFirst: jest.fn(),
              findUnique: jest.fn(),
              create: jest.fn(),
            },
            refreshToken: {
              create: jest.fn(),
              deleteMany: jest.fn(),
            },
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn().mockReturnValue('mock-jwt-token'),
            verify: jest.fn().mockReturnValue({ sub: 'user-1', email: 'test@gather.build', role: 'PARTICIPANT' }),
          },
        },
        {
          provide: MailService,
          useValue: {
            sendEmail: jest.fn().mockResolvedValue({ sent: true }),
            sendRegistrationConfirmation: jest.fn().mockResolvedValue({ sent: true }),
            sendPasswordResetOtp: jest.fn().mockResolvedValue({ sent: false }),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should register a new participant and return JWT tokens', async () => {
    const res = await service.register({
      name: 'Test Hacker',
      email: `hacker-${Date.now()}@gather.build`,
      password: 'StrongPassword123!',
      role: UserRole.PARTICIPANT,
    });

    expect(res).toBeDefined();
    expect(res.user.name).toBe('Test Hacker');
    expect(res.tokens.accessToken).toBe('mock-jwt-token');
    expect(res.tokens.refreshToken).toBe('mock-jwt-token');
  });

  it('should authenticate user and return profile with tokens', async () => {
    const res = await service.login({
      email: 'shashank@gather.build',
      password: 'GatherPass2026!',
    });

    expect(res).toBeDefined();
    expect(res.user.email).toBe('shashank@gather.build');
    expect(res.tokens.accessToken).toBeDefined();
  });

  it('should support token refresh with valid refresh token', async () => {
    const res = await service.refreshToken({
      refreshToken: 'valid-refresh-token',
    });

    expect(res.tokens.accessToken).toBe('mock-jwt-token');
  });
});
