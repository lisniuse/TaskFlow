import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddCommentDto {
  @ApiProperty({ description: '评论内容', example: 'Great work!' })
  @IsString()
  @IsNotEmpty()
  content: string;
}
