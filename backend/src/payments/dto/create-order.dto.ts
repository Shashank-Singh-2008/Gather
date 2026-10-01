import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateOrderDto {
  @ApiProperty({ example: 2499 })
  @IsNumber()
  amount: number;

  @ApiPropertyOptional({ example: 'INR' })
  @IsString()
  @IsOptional()
  currency?: string;

  @ApiPropertyOptional({ example: 'evt-ai-summit-2026' })
  @IsString()
  @IsOptional()
  eventId?: string;

  @ApiPropertyOptional({ example: 'tkt-pro-summit' })
  @IsString()
  @IsOptional()
  ticketTierId?: string;
}
