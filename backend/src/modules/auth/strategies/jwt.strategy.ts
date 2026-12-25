import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../../core/database/prisma.service';

export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_ACCESS_SECRET || 'gather_super_secret_jwt_access_key_min_32_chars_2026',
    });
  }

  async validate(payload: JwtPayload) {
    if (!payload?.sub) {
      throw new UnauthorizedException('Invalid token payload.');
    }

    if (this.prisma.isConnected) {
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: {
          id: true,
          email: true,
          name: true,
          username: true,
          role: true,
          status: true,
          avatar: true,
          bio: true,
          location: true,
          skills: true,
        },
      });

      if (!user || user.status === 'SUSPENDED') {
        throw new UnauthorizedException('User account not found or suspended.');
      }

      return user;
    }

    // In-memory fallback if database is currently offline
    return {
      id: payload.sub,
      email: payload.email,
      name: payload.email.split('@')[0],
      username: payload.email.split('@')[0],
      role: payload.role || 'PARTICIPANT',
      status: 'ACTIVE',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      skills: [],
    };
  }
}
