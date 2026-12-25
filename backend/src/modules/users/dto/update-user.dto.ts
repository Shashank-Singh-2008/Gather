import { IsOptional, IsString, IsArray } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'Shashank Singh' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ example: 'Product architect & engineer' })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiPropertyOptional({ example: 'Bengaluru, India' })
  @IsString()
  @IsOptional()
  location?: string;

  @ApiPropertyOptional({ example: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb' })
  @IsString()
  @IsOptional()
  avatar?: string;

  @ApiPropertyOptional({ example: ['TypeScript', 'Next.js', 'PostgreSQL'] })
  @IsArray()
  @IsOptional()
  skills?: string[];

  @ApiPropertyOptional({ example: 'https://github.com/gather-demo' })
  @IsString()
  @IsOptional()
  github?: string;

  @ApiPropertyOptional({ example: 'https://linkedin.com' })
  @IsString()
  @IsOptional()
  linkedin?: string;

  @ApiPropertyOptional({ example: 'https://gather.build' })
  @IsString()
  @IsOptional()
  website?: string;
}
