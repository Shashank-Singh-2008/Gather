import { Injectable, UnauthorizedException, ConflictException, BadRequestException, NotFoundException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../core/database/prisma.service';
import { MailService } from '../../core/mail/mail.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  // In-memory OTP registry with expiration
  private static otpStore = new Map<string, { otp: string; expiresAt: number; verified: boolean; attempts: number }>();

  // Fallback in-memory user registry for initial dev setup before DB is connected
  private static memoryUsers = new Map<string, any>([
    [
      'shashank@gather.build',
      {
        id: 'usr-shashank-1',
        email: 'shashank@gather.build',
        passwordHash: '$2a$10$Rtf08Aoh5z69qV9ZGwImOeyN9/7Dci53.fXYyEfvaBlI9BQ4ImN2m',
        name: 'Shashank Singh',
        username: 'shashank',
        role: 'ORGANIZER',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        bio: 'Product architect & full-stack engineer.',
        location: 'Bengaluru, India',
        skills: ['TypeScript', 'Next.js', 'PostgreSQL', 'AI Systems'],
      },
    ],
    [
      'devendra@gather.build',
      {
        id: 'usr-devendra-2',
        email: 'devendra@gather.build',
        passwordHash: '$2a$10$Rtf08Aoh5z69qV9ZGwImOeyN9/7Dci53.fXYyEfvaBlI9BQ4ImN2m',
        name: 'Devendra K.',
        username: 'devendra',
        role: 'ORGANIZER',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
        skills: ['Event Operations', 'Logistics'],
      },
    ],
    [
      'maya.lin@gather.build',
      {
        id: 'usr-maya-3',
        email: 'maya.lin@gather.build',
        passwordHash: '$2a$10$Rtf08Aoh5z69qV9ZGwImOeyN9/7Dci53.fXYyEfvaBlI9BQ4ImN2m',
        name: 'Maya Lin',
        username: 'maya_lin',
        role: 'JUDGE',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
        skills: ['AI/ML', 'System Architecture'],
      },
    ],
    [
      'admin@gather.build',
      {
        id: 'usr-admin-1',
        email: 'admin@gather.build',
        passwordHash: '$2a$10$Rtf08Aoh5z69qV9ZGwImOeyN9/7Dci53.fXYyEfvaBlI9BQ4ImN2m',
        name: 'Gather Super Admin',
        username: 'gather_admin',
        role: 'ADMIN',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        skills: ['Security', 'DevOps'],
      },
    ],
  ]);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase().trim();
    const username = (dto.username || email.split('@')[0] + '-' + Math.floor(1000 + Math.random() * 9000)).toLowerCase();
    const role = dto.role || UserRole.PARTICIPANT;

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(dto.password, salt);

    if (this.prisma.isConnected) {
      const existingUser = await this.prisma.user.findFirst({
        where: { OR: [{ email }, { username }] },
      });

      if (existingUser) {
        throw new ConflictException('An account with this email or username already exists.');
      }

      const user = await this.prisma.user.create({
        data: {
          email,
          username,
          name: dto.name,
          passwordHash,
          role,
          avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${username}`,
        },
        select: {
          id: true,
          email: true,
          name: true,
          username: true,
          role: true,
          avatar: true,
          createdAt: true,
        },
      });

      const tokens = await this.generateTokens(user.id, user.email, user.role);
      return { user, tokens, message: 'Account created successfully' };
    }

    // In-memory fallback
    const memoryUser = {
      id: `usr-${uuidv4()}`,
      email,
      name: dto.name,
      username,
      passwordHash,
      role,
      avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${username}`,
      createdAt: new Date().toISOString(),
    };
    AuthService.memoryUsers.set(email, memoryUser);
    const tokens = await this.generateTokens(memoryUser.id, memoryUser.email, memoryUser.role);
    return { user: memoryUser, tokens, message: 'Account created successfully' };
  }

  async login(dto: LoginDto) {
    const email = dto.email.toLowerCase().trim();
    const isSocial = dto.isSocial || !!dto.provider;
    const targetRole = dto.role || (
      email.includes('organizer') ? UserRole.ORGANIZER :
      email.includes('judge') ? UserRole.JUDGE :
      email.includes('admin') ? UserRole.ADMIN : UserRole.PARTICIPANT
    );

    if (this.prisma.isConnected) {
      let user = await this.prisma.user.findUnique({
        where: { email },
      });

      if (isSocial) {
        if (!user) {
          const salt = await bcrypt.genSalt(10);
          const passHash = await bcrypt.hash(uuidv4(), salt);
          user = await this.prisma.user.create({
            data: {
              email,
              username: (email.split('@')[0] + '-' + Math.floor(1000 + Math.random() * 9000)).toLowerCase(),
              name: dto.name || email.split('@')[0],
              passwordHash: passHash,
              role: targetRole,
              avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${email}`,
            },
          });
        }
      } else {
        if (!user) {
          throw new UnauthorizedException('No account found with this email. Please check your email or sign up.');
        }
        if (!dto.password) {
          throw new BadRequestException('Password is required to sign in.');
        }
        const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
        if (!isMatch) {
          throw new UnauthorizedException('Invalid email or password. Please try again.');
        }
      }

      const tokens = await this.generateTokens(user.id, user.email, user.role);
      const { passwordHash: _, ...safeUser } = user;
      return { user: safeUser, tokens, message: `Signed in as ${user.name}` };
    }

    // In-memory fallback
    let memoryUser = AuthService.memoryUsers.get(email);
    if (isSocial) {
      if (!memoryUser) {
        memoryUser = {
          id: `usr-${uuidv4()}`,
          email,
          name: dto.name || email.split('@')[0],
          username: email.split('@')[0],
          role: targetRole,
          avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${email}`,
        };
        AuthService.memoryUsers.set(email, memoryUser);
      }
    } else {
      if (!memoryUser) {
        throw new UnauthorizedException('No account found with this email. Please check your email or sign up.');
      }
      if (!dto.password) {
        throw new BadRequestException('Password is required to sign in.');
      }
      if (!memoryUser.passwordHash) {
        throw new UnauthorizedException('Account credentials are not configured. Please use forgot password.');
      }
      const isMatch = await bcrypt.compare(dto.password, memoryUser.passwordHash);
      if (!isMatch) {
        throw new UnauthorizedException('Invalid email or password. Please try again.');
      }
    }

    const tokens = await this.generateTokens(memoryUser.id, memoryUser.email, memoryUser.role);
    const { passwordHash: _, ...safeUser } = memoryUser;
    return { user: safeUser, tokens, message: `Signed in as ${memoryUser.name}` };
  }

  async refreshToken(dto: RefreshTokenDto) {
    try {
      const payload = this.jwtService.verify(dto.refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || 'gather_super_secret_jwt_refresh_key_min_32_chars_2026',
      });

      const tokens = await this.generateTokens(payload.sub, payload.email, payload.role);
      return { tokens, message: 'Tokens refreshed successfully' };
    } catch {
      throw new UnauthorizedException('Refresh token is invalid or expired.');
    }
  }

  async logout(userId: string) {
    if (this.prisma.isConnected) {
      await this.prisma.refreshToken.deleteMany({
        where: { userId },
      });
    }
    return { success: true, message: 'Logged out successfully.' };
  }

  async me(userId: string) {
    if (this.prisma.isConnected) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          email: true,
          username: true,
          role: true,
          avatar: true,
          bio: true,
          location: true,
          skills: true,
          github: true,
          linkedin: true,
          website: true,
          createdAt: true,
        },
      });
      if (!user) throw new UnauthorizedException('User not found.');
      return user;
    }

    return {
      id: userId,
      name: 'Shashank Singh',
      email: 'shashank@gather.build',
      username: 'shashank',
      role: 'ORGANIZER',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      bio: 'Product architect & full-stack engineer.',
      location: 'Bengaluru, India',
      skills: ['TypeScript', 'Next.js', 'PostgreSQL', 'AI Systems'],
    };
  }

  private async generateTokens(userId: string, email: string, role: string) {
    const payload = { sub: userId, email, role };

    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_ACCESS_SECRET || 'gather_super_secret_jwt_access_key_min_32_chars_2026',
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET || 'gather_super_secret_jwt_refresh_key_min_32_chars_2026',
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    });

    // Store refresh token hash if database is connected
    if (this.prisma.isConnected) {
      const tokenHash = await bcrypt.hash(refreshToken, 8);
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      await this.prisma.refreshToken.create({
        data: {
          tokenHash,
          userId,
          expiresAt,
        },
      });
    }

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer',
      expiresIn: 900, // 15 mins
    };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const email = dto.email.toLowerCase().trim();

    // Check if user exists (in DB or fallback memory)
    let userExists = false;
    let userName = '';

    if (this.prisma.isConnected) {
      const user = await this.prisma.user.findUnique({ where: { email } });
      if (user) {
        userExists = true;
        userName = user.name;
      }
    } else {
      const user = AuthService.memoryUsers.get(email);
      if (user) {
        userExists = true;
        userName = user.name;
      }
    }

    if (!userExists) {
      this.logger.log(`Account for ${email} will be registered upon password reset.`);
      userName = email.split('@')[0];
    }

    // Generate secure 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 15 * 60 * 1000; // 15 mins

    AuthService.otpStore.set(email, {
      otp,
      expiresAt,
      verified: false,
      attempts: 0,
    });

    // Send transactional email
    const delivery = await this.mailService.sendPasswordResetOtp(email, otp, userName);

    return {
      success: true,
      message: delivery.sent
        ? 'A 6-digit verification code has been dispatched to your email address.'
        : 'A 6-digit verification code has been generated. Check your inbox or use dev code below.',
      emailSent: delivery.sent,
      devOtp: !delivery.sent ? otp : undefined,
      expiresInMinutes: 15,
    };
  }

  async verifyOtp(dto: VerifyOtpDto) {
    const email = dto.email.toLowerCase().trim();
    const record = AuthService.otpStore.get(email);

    if (!record) {
      throw new BadRequestException('No password reset request found for this email, or the code has expired.');
    }

    if (Date.now() > record.expiresAt) {
      AuthService.otpStore.delete(email);
      throw new BadRequestException('The verification code has expired. Please request a new code.');
    }

    if (record.attempts >= 5) {
      AuthService.otpStore.delete(email);
      throw new BadRequestException('Too many incorrect attempts. Please request a new code.');
    }

    if (record.otp !== dto.otp.trim()) {
      record.attempts += 1;
      throw new BadRequestException('Invalid verification code. Please check and try again.');
    }

    record.verified = true;
    return {
      success: true,
      message: 'Verification code confirmed. You may now enter your new password.',
    };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const email = dto.email.toLowerCase().trim();
    const record = AuthService.otpStore.get(email);

    if (!record) {
      throw new BadRequestException('Reset session has expired. Please start over.');
    }

    if (Date.now() > record.expiresAt) {
      AuthService.otpStore.delete(email);
      throw new BadRequestException('Verification session expired. Please request a new code.');
    }

    if (!record.verified && record.otp !== dto.otp.trim()) {
      throw new BadRequestException('Invalid verification code.');
    }

    if (dto.newPassword.length < 8) {
      throw new BadRequestException('New password must be at least 8 characters long.');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(dto.newPassword, salt);

    if (this.prisma.isConnected) {
      await this.prisma.user.upsert({
        where: { email },
        update: { passwordHash },
        create: {
          email,
          passwordHash,
          name: email.split('@')[0],
          username: email.split('@')[0] + '-' + Math.floor(1000 + Math.random() * 9000),
          role: UserRole.PARTICIPANT,
        },
      });
    }

    // Also update or insert in-memory fallback user
    const existing = AuthService.memoryUsers.get(email) || {
      id: `usr-${Date.now()}`,
      email,
      name: email.split('@')[0],
      username: email.split('@')[0],
      role: 'PARTICIPANT',
    };
    existing.passwordHash = passwordHash;
    AuthService.memoryUsers.set(email, existing);

    // Clean up OTP store
    AuthService.otpStore.delete(email);

    this.logger.log(`✅ Password successfully reset for user: ${email}`);

    return {
      success: true,
      message: 'Password reset successfully. You can now sign in with your new password.',
    };
  }
}
