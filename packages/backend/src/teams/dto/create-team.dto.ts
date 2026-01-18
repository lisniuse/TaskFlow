import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTeamDto {
  @ApiProperty({ description: '团队名称', example: 'Development Team' })
  @IsString()
  @IsNotEmpty()
  name: string;
}
