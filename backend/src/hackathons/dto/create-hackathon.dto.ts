import { IsNotEmpty, IsOptional, IsString, IsArray, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class TrackInputDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  id?: string;

  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiProperty()
  @IsString()
  prizePool: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  iconName?: string;
}

export class RubricCriteriaInputDto {
  @ApiProperty()
  @IsString()
  id: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiProperty()
  @IsNumber()
  weight: number;

  @ApiProperty()
  @IsNumber()
  maxScore: number;
}

export class CreateHackathonDto {
  @ApiProperty({ example: 'Global Autonomous Agent Hackathon 2026' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ example: 'global-autonomous-agent-hackathon-2026' })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  tagline?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiPropertyOptional({ example: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5' })
  @IsString()
  @IsOptional()
  bannerImage?: string;

  @ApiPropertyOptional({ example: '$75,000' })
  @IsString()
  @IsOptional()
  prizePool?: string;

  @ApiProperty({ example: 'Nov 01, 2026' })
  @IsString()
  registrationDeadline: string;

  @ApiProperty({ example: 'Nov 06, 2026' })
  @IsString()
  startDate: string;

  @ApiProperty({ example: 'Nov 08, 2026' })
  @IsString()
  endDate: string;

  @ApiPropertyOptional({ example: 1 })
  @IsNumber()
  @IsOptional()
  teamSizeMin?: number;

  @ApiPropertyOptional({ example: 4 })
  @IsNumber()
  @IsOptional()
  teamSizeMax?: number;

  @ApiPropertyOptional({ type: [TrackInputDto] })
  @IsArray()
  @IsOptional()
  tracks?: TrackInputDto[];

  @ApiPropertyOptional({ type: [RubricCriteriaInputDto] })
  @IsArray()
  @IsOptional()
  rubric?: RubricCriteriaInputDto[];

  @ApiPropertyOptional()
  @IsArray()
  @IsOptional()
  rules?: string[];
}
