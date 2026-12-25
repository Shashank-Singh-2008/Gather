import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateOrganizationDto {
  @ApiProperty({ example: 'Bengaluru Developers Guild' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ example: 'bangalore-devs-guild' })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiPropertyOptional({ example: 'A community of open source builders' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c' })
  @IsString()
  @IsOptional()
  logo?: string;

  @ApiPropertyOptional({ example: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4' })
  @IsString()
  @IsOptional()
  banner?: string;

  @ApiPropertyOptional({ example: 'https://bangaloredevs.org' })
  @IsString()
  @IsOptional()
  website?: string;

  @ApiPropertyOptional({ example: 'contact@bangaloredevs.org' })
  @IsString()
  @IsOptional()
  email?: string;
}
