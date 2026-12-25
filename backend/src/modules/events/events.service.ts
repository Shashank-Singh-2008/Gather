import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { FilterEventDto } from './dto/filter-event.dto';
import { EventStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  // In-memory fallback dataset aligning with frontend lib/db.ts
  private static memoryEvents: any[] = [
    {
      id: 'evt-ai-summit-2026',
      title: 'Global AI Builders Summit 2026',
      slug: 'global-ai-builders-summit-2026',
      tagline: 'Autonomous Agents, Large Reasoning Models & Production Inference',
      description: 'The premier annual gathering of artificial intelligence researchers, production ML engineers, and founders building autonomous multi-agent systems and real-time inference engines. Join 1,200+ engineers for two intensive days of technical deep dives, architectural war stories, and networking.',
      category: 'AI',
      mode: 'IN_PERSON',
      date: 'Oct 24, 2026',
      endDate: 'Oct 25, 2026',
      time: '09:00 AM - 06:00 PM IST',
      location: 'Bengaluru, India',
      venueName: 'The Leela Palace Convention Center',
      address: '23 Old Airport Road, HAL 2nd Stage, Kodihalli, Bengaluru, Karnataka 560008',
      bannerImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
      organizerId: 'usr_shashank',
      organizerName: 'Gather Foundation',
      organizerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
      organizerEmail: 'events@gather.build',
      capacity: 1200,
      registeredCount: 842,
      isFeatured: true,
      status: 'PUBLISHED',
      ticketTiers: [
        {
          id: 'tkt-free-pass',
          name: 'Community Pass',
          description: 'Access to keynote sessions, open expo hall, and community stage talks.',
          price: 0,
          available: 500,
          sold: 430,
          perks: ['Main Stage Access', 'Expo Hall Entry', 'Digital Certificate', 'Lunch & Refreshments'],
        },
        {
          id: 'tkt-pro-summit',
          name: 'Full Pro Pass',
          description: 'Complete all-access pass including hands-on workshops, VIP networking dinner, and speaker lounge.',
          price: 2499,
          available: 300,
          sold: 260,
          perks: ['Hands-on Agent Workshops', 'VIP Speaker Mixer', 'Swag Kit & Hardware Badge', 'Priority Check-in'],
        },
      ],
      speakers: [
        {
          id: 'spk-1',
          name: 'Dr. Aris Thorne',
          role: 'Head of Systems AI',
          company: 'Anthropic Labs',
          avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
          bio: 'Pioneered low-latency reasoning engines for real-time robotic agent coordination.',
        },
        {
          id: 'spk-2',
          name: 'Elena Rostova',
          role: 'Distinguished Engineer',
          company: 'Google DeepMind',
          avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
          bio: 'Leading research on verifiable synthetic data pipelines for code synthesis.',
        },
      ],
      agenda: [
        {
          id: 'ag-1',
          time: '09:00 AM',
          title: 'Keynote: The Post-Transformer Reasoning Architecture',
          description: 'Architectural breakdown of state-space models and dynamic graph reasoning.',
        },
        {
          id: 'ag-2',
          time: '11:15 AM',
          title: 'Production Multi-Agent Orchestration Patterns',
          description: 'Zero-hallucination agentic handoffs and real-time execution sandboxes.',
        },
      ],
      rules: ['Valid digital QR ticket required at badge collection desks.'],
      faqs: [{ question: 'Will sessions be recorded?', answer: 'Yes, available on Gather within 48h.' }],
      tags: ['Artificial Intelligence', 'LLMs', 'Multi-Agent', 'Inference'],
      createdAt: '2026-08-01',
    },
    {
      id: 'evt-react-next-conf',
      title: 'React & Next.js Core Meetup',
      slug: 'react-next-core-meetup-2026',
      tagline: 'Server Components, React 19 Compiler & Streaming Microfrontends',
      description: 'An evening of deep technical conversations with core contributors and engineering leads building large-scale frontend platforms with Server Actions, PPR, and modern bundle pipelines.',
      category: 'Tech',
      mode: 'HYBRID',
      date: 'Nov 07, 2026',
      endDate: 'Nov 07, 2026',
      time: '05:30 PM - 09:00 PM IST',
      location: 'Bengaluru & Virtual Stream',
      venueName: 'Hasura Tech Hub, Indiranagar',
      address: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka',
      bannerImage: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
      organizerId: 'usr_shashank',
      organizerName: 'Bengaluru Developers Guild',
      organizerAvatar: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=120&q=80',
      organizerEmail: 'organizers@bangaloredevs.org',
      capacity: 250,
      registeredCount: 215,
      isFeatured: true,
      status: 'PUBLISHED',
      ticketTiers: [
        {
          id: 'tkt-react-free',
          name: 'In-Person Pass',
          description: 'RSVP for seating at Hasura Tech Hub. Includes artisanal pizza, craft brews and networking.',
          price: 0,
          available: 150,
          sold: 140,
          perks: ['In-Person Seating', 'Networking Hour', 'Craft Brews & Pizza'],
        },
      ],
      speakers: [],
      agenda: [],
      rules: ['Registration must match your photo ID.'],
      faqs: [],
      tags: ['React', 'Next.js', 'Frontend', 'TypeScript'],
      createdAt: '2026-08-10',
    },
  ];

  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateEventDto) {
    const slug = dto.slug || dto.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    if (this.prisma.isConnected) {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      const newEvent = await this.prisma.event.create({
        data: {
          title: dto.title,
          slug,
          tagline: dto.tagline || 'Technical event hosted on Gather',
          description: dto.description,
          category: dto.category || 'Tech',
          mode: dto.mode || 'IN_PERSON',
          date: dto.date,
          endDate: dto.endDate || dto.date,
          time: dto.time || '10:00 AM - 05:00 PM',
          location: dto.location || 'Bengaluru, India',
          venueName: dto.venueName || 'Convention Hub',
          address: dto.address || 'Central Stage',
          bannerImage: dto.bannerImage || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
          capacity: dto.capacity || 200,
          organizerId: userId,
          rules: dto.rules || [],
          faqs: dto.faqs || [],
          tags: dto.tags || ['Tech'],
          ticketTiers: {
            create: (dto.ticketTiers || [
              {
                name: 'General Admission',
                description: 'Standard event pass',
                price: 0,
                available: dto.capacity || 200,
                perks: ['Event access', 'Refreshments'],
              },
            ]).map((t) => ({
              name: t.name,
              description: t.description || '',
              price: t.price,
              available: t.available || 100,
              perks: t.perks || [],
            })),
          },
          speakers: {
            create: (dto.speakers || []).map((s) => ({
              name: s.name,
              role: s.role,
              company: s.company,
              avatar: s.avatar,
              bio: s.bio || '',
            })),
          },
          agenda: {
            create: (dto.agenda || []).map((a) => ({
              time: a.time,
              title: a.title,
              description: a.description || '',
            })),
          },
        },
        include: {
          ticketTiers: true,
          speakers: true,
          agenda: true,
          organizer: { select: { id: true, name: true, avatar: true, email: true } },
        },
      });

      return newEvent;
    }

    // In-memory fallback
    const memEvent = {
      id: `evt-${uuidv4().slice(0, 8)}`,
      title: dto.title,
      slug,
      tagline: dto.tagline || 'Technical event hosted on Gather',
      description: dto.description,
      category: dto.category || 'Tech',
      mode: dto.mode || 'IN_PERSON',
      date: dto.date,
      endDate: dto.endDate || dto.date,
      time: dto.time || '10:00 AM - 05:00 PM',
      location: dto.location || 'Bengaluru, India',
      venueName: dto.venueName || 'Tech Hub',
      address: dto.address || 'Central Auditorium',
      bannerImage: dto.bannerImage || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
      organizerId: userId,
      organizerName: 'Gather Host',
      organizerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
      organizerEmail: 'host@gather.build',
      capacity: dto.capacity || 200,
      registeredCount: 0,
      isFeatured: false,
      status: 'PUBLISHED',
      ticketTiers: (dto.ticketTiers || [
        {
          id: `tkt-${Date.now()}`,
          name: 'General Admission',
          description: 'Standard event pass',
          price: 0,
          available: 200,
          sold: 0,
          perks: ['Event access'],
        },
      ]).map((t, idx) => ({
        id: t.id || `tkt-${Date.now()}-${idx}`,
        name: t.name,
        description: t.description || '',
        price: t.price,
        available: t.available || 100,
        sold: 0,
        perks: t.perks || [],
      })),
      speakers: dto.speakers || [],
      agenda: dto.agenda || [],
      rules: dto.rules || [],
      faqs: dto.faqs || [],
      tags: dto.tags || ['Tech'],
      createdAt: new Date().toISOString(),
    };

    EventsService.memoryEvents.unshift(memEvent);
    return memEvent;
  }

  async findAll(filter: FilterEventDto) {
    const q = filter.q?.toLowerCase();
    const category = filter.category;
    const mode = filter.mode;
    const status = filter.status;

    if (this.prisma.isConnected) {
      const where: any = {};

      if (q) {
        where.OR = [
          { title: { contains: q, mode: 'insensitive' } },
          { tagline: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
        ];
      }

      if (category && category !== 'All') {
        where.category = { equals: category, mode: 'insensitive' };
      }

      if (mode && mode !== ('All' as any)) {
        where.mode = mode;
      }

      if (status) {
        where.status = status;
      }

      const page = Number(filter.page) || 1;
      const limit = Number(filter.limit) || 50;
      const skip = (page - 1) * limit;

      const [events, total] = await Promise.all([
        this.prisma.event.findMany({
          where,
          include: {
            ticketTiers: true,
            speakers: true,
            agenda: true,
            organizer: { select: { id: true, name: true, avatar: true, email: true } },
          },
          orderBy: { createdAt: 'desc' },
          skip,
          take: limit,
        }),
        this.prisma.event.count({ where }),
      ]);

      return {
        events: events.map((e) => ({
          ...e,
          organizerName: e.organizer?.name || 'Gather Host',
          organizerAvatar: e.organizer?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
          organizerEmail: e.organizer?.email || 'events@gather.build',
        })),
        total,
        page,
        limit,
      };
    }

    // In-memory fallback
    let list = [...EventsService.memoryEvents];
    if (q) {
      list = list.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.tagline?.toLowerCase().includes(q) ||
          e.tags?.some((t: string) => t.toLowerCase().includes(q)),
      );
    }
    if (category && category !== 'All') {
      list = list.filter((e) => e.category.toLowerCase() === category.toLowerCase());
    }
    if (mode && mode !== ('All' as any)) {
      list = list.filter((e) => e.mode.toLowerCase() === mode.toLowerCase());
    }
    if (status) {
      list = list.filter((e) => e.status === status);
    }

    return {
      events: list,
      total: list.length,
      page: 1,
      limit: list.length,
    };
  }

  async findOne(idOrSlug: string) {
    if (this.prisma.isConnected) {
      const event = await this.prisma.event.findFirst({
        where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
        include: {
          ticketTiers: true,
          speakers: true,
          agenda: true,
          organizer: { select: { id: true, name: true, avatar: true, email: true } },
        },
      });

      if (!event) throw new NotFoundException('Event not found');

      return {
        ...event,
        organizerName: event.organizer?.name || 'Gather Host',
        organizerAvatar: event.organizer?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
        organizerEmail: event.organizer?.email || 'events@gather.build',
      };
    }

    const found = EventsService.memoryEvents.find((e) => e.id === idOrSlug || e.slug === idOrSlug);
    if (!found) throw new NotFoundException('Event not found');
    return found;
  }

  async update(id: string, userId: string, dto: Partial<CreateEventDto>) {
    if (this.prisma.isConnected) {
      const existing = await this.prisma.event.findUnique({ where: { id } });
      if (!existing) throw new NotFoundException('Event not found');
      if (existing.organizerId !== userId) {
        throw new ForbiddenException('You are not authorized to update this event.');
      }

      return this.prisma.event.update({
        where: { id },
        data: {
          title: dto.title,
          tagline: dto.tagline,
          description: dto.description,
          category: dto.category,
          date: dto.date,
          time: dto.time,
          venueName: dto.venueName,
          address: dto.address,
          bannerImage: dto.bannerImage,
        },
      });
    }

    const event = EventsService.memoryEvents.find((e) => e.id === id);
    if (!event) throw new NotFoundException('Event not found');
    Object.assign(event, dto);
    return event;
  }

  async publish(id: string, userId: string) {
    if (this.prisma.isConnected) {
      const existing = await this.prisma.event.findUnique({ where: { id } });
      if (!existing) throw new NotFoundException('Event not found');
      if (existing.organizerId !== userId) {
        throw new ForbiddenException('Not authorized to publish event.');
      }
      return this.prisma.event.update({
        where: { id },
        data: { status: EventStatus.PUBLISHED },
      });
    }
    const event = EventsService.memoryEvents.find((e) => e.id === id);
    if (event) event.status = 'PUBLISHED';
    return event;
  }

  async cancel(id: string, userId: string) {
    if (this.prisma.isConnected) {
      return this.prisma.event.update({
        where: { id },
        data: { status: EventStatus.CANCELLED },
      });
    }
    const event = EventsService.memoryEvents.find((e) => e.id === id);
    if (event) event.status = 'CANCELLED';
    return event;
  }

  async delete(id: string, userId: string) {
    if (this.prisma.isConnected) {
      return this.prisma.event.delete({ where: { id } });
    }
    EventsService.memoryEvents = EventsService.memoryEvents.filter((e) => e.id !== id);
    return { success: true };
  }
}
