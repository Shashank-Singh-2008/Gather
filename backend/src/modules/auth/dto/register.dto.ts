import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

export class RegisterDto {
  @ApiProperty({ example: 'Shashank Singh' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'shashank@gather.build' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'GatherPass2026!', minLength: 8 })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiPropertyOptional({ example: 'shashank' })
  @IsString()
  @IsOptional()
  username?: string;

  @ApiPropertyOptional({ enum: UserRole, default: UserRole.PARTICIPANT })
  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;
}
