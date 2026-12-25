import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CheckInDto {
  @ApiProperty({ example: 'GATH-TKT-AI-994827' })
  @IsString()
  @IsNotEmpty()
  tokenOrId: string;
}
