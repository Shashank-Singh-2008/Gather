import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class OrganizationsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateOrganizationDto) {
    const slug = dto.slug || dto.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    if (this.prisma.isConnected) {
      return this.prisma.organization.create({
        data: {
          name: dto.name,
          slug,
          description: dto.description,
          logo: dto.logo,
          banner: dto.banner,
          website: dto.website,
          email: dto.email,
          members: {
            create: {
              userId,
              role: 'OWNER',
            },
          },
        },
        include: {
          members: true,
        },
      });
    }

    return {
      id: `org-${uuidv4()}`,
      name: dto.name,
      slug,
      description: dto.description,
      logo: dto.logo,
      banner: dto.banner,
      website: dto.website,
      email: dto.email,
      members: [{ userId, role: 'OWNER' }],
      createdAt: new Date().toISOString(),
    };
  }

  async findAll() {
    if (this.prisma.isConnected) {
      return this.prisma.organization.findMany({
        include: {
          _count: { select: { events: true, members: true } },
        },
      });
    }
    return [
      {
        id: 'comm-bangalore-devs',
        name: 'Bengaluru Developers Guild',
        slug: 'bangalore-devs-guild',
        description: 'India’s most vibrant collective of systems architects, hackers, and open-source contributors.',
        logo: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=200&q=80',
        banner: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
        membersCount: 14200,
        eventsCount: 48,
      },
      {
        id: 'comm-rust-india',
        name: 'Rustaceans India',
        slug: 'rust-india',
        description: 'A community dedicated to advancing Rust adoption across backend infrastructure.',
        logo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80',
        banner: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
        membersCount: 8400,
        eventsCount: 22,
      },
    ];
  }

  async findOne(idOrSlug: string) {
    if (this.prisma.isConnected) {
      const org = await this.prisma.organization.findFirst({
        where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
        include: {
          members: { include: { user: { select: { id: true, name: true, avatar: true, email: true } } } },
          events: true,
        },
      });
      if (!org) throw new NotFoundException('Organization not found');
      return org;
    }
    const all = await this.findAll();
    const found = all.find((o) => o.id === idOrSlug || o.slug === idOrSlug);
    if (!found) throw new NotFoundException('Organization not found');
    return found;
  }

  async update(id: string, userId: string, dto: UpdateOrganizationDto) {
    if (this.prisma.isConnected) {
      const member = await this.prisma.organizationMember.findUnique({
        where: { organizationId_userId: { organizationId: id, userId } },
      });
      if (!member || (member.role !== 'OWNER' && member.role !== 'ADMIN')) {
        throw new ForbiddenException('You do not have permission to manage this organization.');
      }

      return this.prisma.organization.update({
        where: { id },
        data: dto,
      });
    }
    return { id, ...dto };
  }

  async delete(id: string, userId: string) {
    if (this.prisma.isConnected) {
      const member = await this.prisma.organizationMember.findUnique({
        where: { organizationId_userId: { organizationId: id, userId } },
      });
      if (!member || member.role !== 'OWNER') {
        throw new ForbiddenException('Only the owner can delete this organization.');
      }
      return this.prisma.organization.delete({ where: { id } });
    }
    return { success: true };
  }
}
