import { IsNotEmpty, IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class VerifyPaymentDto {
  @ApiProperty({ example: 'order_DAjkl34891jkl' })
  @IsString()
  @IsNotEmpty()
  razorpay_order_id: string;

  @ApiProperty({ example: 'pay_DAjkl992134jkl' })
  @IsString()
  @IsNotEmpty()
  razorpay_payment_id: string;

  @ApiProperty({ example: '9a8d9a78bf79a8d79f8a7...' })
  @IsString()
  @IsNotEmpty()
  razorpay_signature: string;

  @ApiPropertyOptional({ example: 'evt-ai-summit-2026' })
  @IsString()
  @IsOptional()
  eventId?: string;

  @ApiPropertyOptional({ example: 'tkt-pro-summit' })
  @IsString()
  @IsOptional()
  ticketTierId?: string;
}
