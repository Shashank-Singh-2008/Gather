import { IsNotEmpty, IsOptional, IsString, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSubmissionDto {
  @ApiProperty({ example: 'hack-autonomous-agents-2026' })
  @IsString()
  @IsNotEmpty()
  hackathonId: string;

  @ApiPropertyOptional({ example: 'team-sentinel' })
  @IsString()
  @IsOptional()
  teamId?: string;

  @ApiProperty({ example: 'Sentinel: Self-Healing CI/CD Agent Swarm' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ example: 'Autonomous root-cause diagnosis' })
  @IsString()
  @IsOptional()
  tagline?: string;

  @ApiPropertyOptional({ example: 'trk-devtools' })
  @IsString()
  @IsOptional()
  trackId?: string;

  @ApiProperty({ example: 'https://github.com/gather-demo/sentinel-agent' })
  @IsString()
  @IsNotEmpty()
  repoUrl: string;

  @ApiPropertyOptional({ example: 'https://sentinel-agent.vercel.app' })
  @IsString()
  @IsOptional()
  demoUrl?: string;

  @ApiPropertyOptional({ example: 'https://youtube.com/watch?v=demo' })
  @IsString()
  @IsOptional()
  videoUrl?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  pitchDeckUrl?: string;

  @ApiProperty({ example: 'Sentinel monitors CI/CD pipelines...' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  challenges?: string;

  @ApiPropertyOptional({ example: ['TypeScript', 'Rust', 'Docker'] })
  @IsArray()
  @IsOptional()
  techStack?: string[];

  @ApiPropertyOptional()
  @IsArray()
  @IsOptional()
  screenshots?: string[];

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  teamName?: string;
}
