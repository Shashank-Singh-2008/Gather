import { IsNotEmpty, IsOptional, IsString, IsEnum, IsNumber, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EventMode, EventStatus } from '@prisma/client';

export class TicketTierInputDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  id?: string;

  @ApiProperty({ example: 'General Admission' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ example: 'Full day access pass' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 499 })
  @IsNumber()
  price: number;

  @ApiPropertyOptional({ example: 200 })
  @IsNumber()
  @IsOptional()
  available?: number;

  @ApiPropertyOptional({ example: ['Entry', 'Lunch'] })
  @IsArray()
  @IsOptional()
  perks?: string[];
}

export class SpeakerInputDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  role: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  company: string;

  @ApiProperty()
  @IsString()
  avatar: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  bio?: string;
}

export class AgendaItemInputDto {
  @ApiProperty()
  @IsString()
  time: string;

  @ApiProperty()
  @IsString()
  title: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  description?: string;
}

export class CreateEventDto {
  @ApiProperty({ example: 'Global AI Builders Summit 2026' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ example: 'global-ai-builders-summit-2026' })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiPropertyOptional({ example: 'Autonomous Agents, Large Reasoning Models & Production Inference' })
  @IsString()
  @IsOptional()
  tagline?: string;

  @ApiProperty({ example: 'Comprehensive gathering of AI researchers...' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiPropertyOptional({ example: 'AI' })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional({ enum: EventMode, default: EventMode.IN_PERSON })
  @IsEnum(EventMode)
  @IsOptional()
  mode?: EventMode;

  @ApiProperty({ example: 'Oct 24, 2026' })
  @IsString()
  @IsNotEmpty()
  date: string;

  @ApiPropertyOptional({ example: 'Oct 25, 2026' })
  @IsString()
  @IsOptional()
  endDate?: string;

  @ApiPropertyOptional({ example: '09:00 AM - 06:00 PM IST' })
  @IsString()
  @IsOptional()
  time?: string;

  @ApiPropertyOptional({ example: 'Bengaluru, India' })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiPropertyOptional({ example: 'The Leela Palace Convention Center' })
  @IsString()
  @IsOptional()
  venueName?: string;

  @ApiPropertyOptional({ example: '23 Old Airport Road, HAL 2nd Stage' })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({ example: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87' })
  @IsString()
  @IsOptional()
  bannerImage?: string;

  @ApiPropertyOptional({ example: 1200 })
  @IsNumber()
  @IsOptional()
  capacity?: number;

  @ApiPropertyOptional({ type: [TicketTierInputDto] })
  @IsArray()
  @IsOptional()
  ticketTiers?: TicketTierInputDto[];

  @ApiPropertyOptional({ type: [SpeakerInputDto] })
  @IsArray()
  @IsOptional()
  speakers?: SpeakerInputDto[];

  @ApiPropertyOptional({ type: [AgendaItemInputDto] })
  @IsArray()
  @IsOptional()
  agenda?: AgendaItemInputDto[];

  @ApiPropertyOptional({ example: ['Code of conduct applies'] })
  @IsArray()
  @IsOptional()
  rules?: string[];

  @ApiPropertyOptional()
  @IsArray()
  @IsOptional()
  faqs?: { question: string; answer: string }[];

  @ApiPropertyOptional({ example: ['AI', 'LLM'] })
  @IsArray()
  @IsOptional()
  tags?: string[];
}
