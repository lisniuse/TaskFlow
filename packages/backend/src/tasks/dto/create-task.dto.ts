import { IsNotEmpty, IsString, IsOptional, IsDateString, IsNumber, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTaskDto {
  @ApiProperty({ description: '任务标题', example: 'Complete project documentation' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiPropertyOptional({ description: '任务描述', example: 'Detailed description of the task' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: '截止日期', example: '2023-12-31T23:59:59Z' })
  @IsDateString()
  @IsOptional()
  dueDate?: string;

  @ApiProperty({ description: '所属团队ID', example: 1 })
  @IsNumber()
  @IsNotEmpty()
  teamId: number;

  @ApiPropertyOptional({ description: '父任务ID', example: null })
  @IsNumber()
  @IsOptional()
  parentTaskId?: number;

  @ApiPropertyOptional({ description: '被分配者ID列表', example: [1, 2] })
  @IsArray()
  @IsOptional()
  assigneeIds?: number[];

  @ApiPropertyOptional({ description: '关注者ID列表', example: [3, 4] })
  @IsArray()
  @IsOptional()
  followerIds?: number[];
}
