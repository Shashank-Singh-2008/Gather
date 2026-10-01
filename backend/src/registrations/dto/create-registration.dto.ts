import { IsNotEmpty, IsOptional, IsString, IsNumber } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRegistrationDto {
  @ApiProperty({ example: 'evt-ai-summit-2026' })
  @IsString()
  @IsNotEmpty()
  eventId: string;

  @ApiProperty({ example: 'tkt-pro-summit' })
  @IsString()
  @IsNotEmpty()
  ticketTierId: string;

  @ApiPropertyOptional({ example: 'Shashank Singh' })
  @IsString()
  @IsOptional()
  userName?: string;

  @ApiPropertyOptional({ example: 'shashank@gather.build' })
  @IsString()
  @IsOptional()
  userEmail?: string;

  @ApiPropertyOptional({ example: 2499 })
  @IsNumber()
  @IsOptional()
  price?: number;

  @ApiPropertyOptional()
  @IsOptional()
  formAnswers?: Record<string, any>;
}
