import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, Query } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { AddCommentDto } from './dto/add-comment.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiQuery, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @ApiOperation({ summary: '创建新任务' })
  @ApiResponse({ status: 201, description: '任务创建成功。' })
  create(@Body() createTaskDto: CreateTaskDto, @Request() req: any) {
    return this.tasksService.create(createTaskDto, req.user.userId);
  }

  @Get()
  @ApiOperation({ summary: '获取所有任务（支持筛选）' })
  @ApiResponse({ status: 200, description: '返回所有任务列表。' })
  @ApiQuery({ name: 'teamId', required: false, description: '团队ID' })
  @ApiQuery({ name: 'creatorId', required: false, description: '创建者ID' })
  @ApiQuery({ name: 'assigneeId', required: false, description: '被分配者ID' })
  @ApiQuery({ name: 'sortBy', required: false, description: '排序字段 (例如: createdAt:desc)' })
  findAll(@Request() req: any, @Query('teamId') teamId?: string, @Query('creatorId') creatorId?: string, @Query('assigneeId') assigneeId?: string, @Query('sortBy') sortBy?: string) {
    return this.tasksService.findAll(req.user.userId, { 
      teamId: teamId ? +teamId : undefined,
      creatorId: creatorId ? +creatorId : undefined,
      assigneeId: assigneeId ? +assigneeId : undefined,
      sortBy
    });
  }

  @Get(':id')
  @ApiOperation({ summary: '根据ID获取任务' })
  @ApiResponse({ status: 200, description: '返回任务详情。' })
  @ApiResponse({ status: 404, description: '未找到该任务。' })
  findOne(@Param('id') id: string) {
    return this.tasksService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新任务' })
  @ApiResponse({ status: 200, description: '任务更新成功。' })
  update(@Param('id') id: string, @Body() updateTaskDto: UpdateTaskDto, @Request() req: any) {
    return this.tasksService.update(+id, updateTaskDto, req.user.userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除任务' })
  @ApiResponse({ status: 200, description: '任务删除成功。' })
  remove(@Param('id') id: string) {
    return this.tasksService.remove(+id);
  }

  @Post(':id/comments')
  @ApiOperation({ summary: '添加任务评论' })
  @ApiResponse({ status: 201, description: '评论添加成功。' })
  addComment(@Param('id') id: string, @Body() addCommentDto: AddCommentDto, @Request() req: any) {
    return this.tasksService.addComment(+id, addCommentDto.content, req.user.userId);
  }
}
