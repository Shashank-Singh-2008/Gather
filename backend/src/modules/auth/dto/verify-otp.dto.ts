import { IsEmail, IsNotEmpty, Length } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyOtpDto {
  @ApiProperty({ example: 'shashank@gather.build' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: '849201', description: '6-digit OTP received via email' })
  @IsNotEmpty()
  @Length(6, 6)
  otp: string;
}
