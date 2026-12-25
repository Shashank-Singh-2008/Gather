import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findMe(userId: string) {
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
      if (!user) throw new NotFoundException('User profile not found');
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

  async updateMe(userId: string, dto: UpdateUserDto) {
    if (this.prisma.isConnected) {
      return this.prisma.user.update({
        where: { id: userId },
        data: { ...dto },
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
        },
      });
    }
    return { id: userId, ...dto };
  }

  async findById(id: string) {
    if (this.prisma.isConnected) {
      const user = await this.prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          name: true,
          username: true,
          role: true,
          avatar: true,
          bio: true,
          location: true,
          skills: true,
          github: true,
          linkedin: true,
          website: true,
        },
      });
      if (!user) throw new NotFoundException('User not found');
      return user;
    }
    return {
      id,
      name: 'Gather Contributor',
      username: 'contributor',
      role: 'PARTICIPANT',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      skills: ['TypeScript'],
    };
  }
}
