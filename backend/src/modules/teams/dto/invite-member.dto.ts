import { IsEmail, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class InviteMemberDto {
  @ApiProperty({ example: 'colleague@gather.build' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}
