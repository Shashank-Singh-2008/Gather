import { IsOptional, IsString, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { EventMode, EventStatus } from '@prisma/client';

export class FilterEventDto {
  @ApiPropertyOptional({ description: 'Search keyword across title, tagline, tags' })
  @IsString()
  @IsOptional()
  q?: string;

  @ApiPropertyOptional({ description: 'Filter by category (Tech, AI, Web3, etc.)' })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional({ enum: EventMode, description: 'Filter by mode (IN_PERSON, ONLINE, HYBRID)' })
  @IsEnum(EventMode)
  @IsOptional()
  mode?: EventMode;

  @ApiPropertyOptional({ enum: EventStatus, description: 'Filter by status (DRAFT, PUBLISHED, etc.)' })
  @IsEnum(EventStatus)
  @IsOptional()
  status?: EventStatus;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  page?: number;

  @ApiPropertyOptional({ example: 20 })
  @IsOptional()
  limit?: number;
}
