import { IsEmail, IsNotEmpty, IsString, IsOptional, IsEnum, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

export class LoginDto {
  @ApiProperty({ example: 'shashank@gather.build' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ example: 'GatherPass2026!' })
  @IsString()
  @IsOptional()
  password?: string;

  @ApiPropertyOptional({ enum: UserRole })
  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;

  @ApiPropertyOptional({ example: 'Shashank Singh' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ example: false })
  @IsBoolean()
  @IsOptional()
  isSocial?: boolean;

  @ApiPropertyOptional({ example: 'google' })
  @IsString()
  @IsOptional()
  provider?: string;
}
