import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { InviteMemberDto } from './dto/invite-member.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TeamsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateTeamDto) {
    const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    if (this.prisma.isConnected) {
      const hackathon = await this.prisma.hackathon.findUnique({
        where: { id: dto.hackathonId },
      });
      if (!hackathon) throw new NotFoundException('Hackathon not found');

      // Create team and assign creator as Lead
      const team = await this.prisma.team.create({
        data: {
          hackathonId: dto.hackathonId,
          name: dto.name,
          inviteCode,
          leadId: userId,
          trackId: dto.trackId,
          members: {
            create: {
              userId,
              role: 'Lead',
            },
          },
        },
        include: {
          members: { include: { user: true } },
          lead: true,
        },
      });

      await this.prisma.hackathon.update({
        where: { id: dto.hackathonId },
        data: { registeredTeamsCount: { increment: 1 } },
      });

      return team;
    }

    return {
      id: `team-${uuidv4().slice(0, 8)}`,
      hackathonId: dto.hackathonId,
      name: dto.name,
      inviteCode,
      leadId: userId,
      members: [{ userId, role: 'Lead' }],
      locked: false,
      createdAt: new Date().toISOString(),
    };
  }

  async findOne(id: string) {
    if (this.prisma.isConnected) {
      const team = await this.prisma.team.findUnique({
        where: { id },
        include: {
          members: { include: { user: true } },
          submissions: true,
          lead: true,
        },
      });
      if (!team) throw new NotFoundException('Team not found');
      return team;
    }

    return {
      id,
      name: 'Sentinel Systems',
      inviteCode: 'SENTINEL2026',
      leadId: 'usr_shashank',
      members: [{ userId: 'usr_shashank', role: 'Lead', name: 'Shashank Singh' }],
      locked: false,
    };
  }

  async joinWithInviteCode(userId: string, inviteCode: string) {
    if (this.prisma.isConnected) {
      const team = await this.prisma.team.findUnique({
        where: { inviteCode },
        include: {
          hackathon: true,
          members: true,
        },
      });

      if (!team) throw new NotFoundException('Invalid team invite code.');
      if (team.locked) throw new BadRequestException('This team has already been locked for submissions.');
      if (team.members.length >= team.hackathon.teamSizeMax) {
        throw new BadRequestException(`Team capacity reached (${team.hackathon.teamSizeMax} max).`);
      }

      const alreadyMember = team.members.some((m) => m.userId === userId);
      if (alreadyMember) throw new BadRequestException('You are already a member of this team.');

      return this.prisma.teamMember.create({
        data: {
          teamId: team.id,
          userId,
          role: 'Developer',
        },
      });
    }

    return { success: true, message: 'Joined team successfully' };
  }

  async removeMember(teamId: string, leadUserId: string, targetUserId: string) {
    if (this.prisma.isConnected) {
      const team = await this.prisma.team.findUnique({ where: { id: teamId } });
      if (!team) throw new NotFoundException('Team not found');
      if (team.leadId !== leadUserId && leadUserId !== targetUserId) {
        throw new ForbiddenException('Only team leads can remove members.');
      }

      await this.prisma.teamMember.delete({
        where: { teamId_userId: { teamId, userId: targetUserId } },
      });
      return { success: true, message: 'Member removed' };
    }
    return { success: true };
  }
}
