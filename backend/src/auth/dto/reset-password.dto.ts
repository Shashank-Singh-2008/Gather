import { IsEmail, IsNotEmpty, Length, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ResetPasswordDto {
  @ApiProperty({ example: 'shashank@gather.build' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: '849201', description: '6-digit OTP' })
  @IsNotEmpty()
  @Length(6, 6)
  otp: string;

  @ApiProperty({ example: 'NewSecretPass2026!', minLength: 8, description: 'New password' })
  @IsNotEmpty()
  @MinLength(8)
  newPassword: string;
}
