import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTeamDto {
  @ApiProperty({ example: 'hack-autonomous-agents-2026' })
  @IsString()
  @IsNotEmpty()
  hackathonId: string;

  @ApiProperty({ example: 'Sentinel Systems' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ example: 'trk-devtools' })
  @IsString()
  @IsOptional()
  trackId?: string;
}
