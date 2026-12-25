import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SubmitEvaluationDto {
  @ApiProperty({ example: 'sub-sentinel-ai' })
  @IsString()
  @IsNotEmpty()
  submissionId: string;

  @ApiProperty({ example: { 'crit-innovation': 9, 'crit-execution': 10 } })
  scores: Record<string, number>;

  @ApiProperty({ example: 9.5 })
  @IsNumber()
  weightedTotal: number;

  @ApiPropertyOptional({ example: 'Clean architecture.' })
  @IsString()
  @IsOptional()
  privateNotes?: string;

  @ApiPropertyOptional({ example: 'Great live demo.' })
  @IsString()
  @IsOptional()
  publicFeedback?: string;

  @ApiPropertyOptional({ example: 'Dr. Alan Turing' })
  @IsString()
  @IsOptional()
  judgeName?: string;
}
