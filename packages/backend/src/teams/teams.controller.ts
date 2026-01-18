import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { TeamsService } from './teams.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('teams')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Post()
  @ApiOperation({ summary: '创建新团队' })
  @ApiResponse({ status: 201, description: '团队创建成功。' })
  create(@Body() createTeamDto: CreateTeamDto, @Request() req: any) {
    return this.teamsService.create(createTeamDto, req.user.userId);
  }

  @Get()
  @ApiOperation({ summary: '获取当前用户的所有团队' })
  @ApiResponse({ status: 200, description: '返回团队列表。' })
  findAll(@Request() req: any) {
    return this.teamsService.findAll(req.user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: '根据ID获取团队' })
  @ApiResponse({ status: 200, description: '返回团队详情。' })
  @ApiResponse({ status: 404, description: '未找到该团队。' })
  findOne(@Param('id') id: string) {
    return this.teamsService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: '更新团队信息' })
  @ApiResponse({ status: 200, description: '团队信息更新成功。' })
  update(@Param('id') id: string, @Body() updateTeamDto: UpdateTeamDto) {
    return this.teamsService.update(+id, updateTeamDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除团队' })
  @ApiResponse({ status: 200, description: '团队删除成功。' })
  remove(@Param('id') id: string) {
    return this.teamsService.remove(+id);
  }

  @Post(':id/members')
  @ApiOperation({ summary: '添加团队成员' })
  @ApiResponse({ status: 201, description: '成员添加成功。' })
  addMember(@Param('id') id: string, @Body('userId') userId: number) {
    return this.teamsService.addMember(+id, userId);
  }

  @Delete(':id/members/:userId')
  @ApiOperation({ summary: '移除团队成员' })
  @ApiResponse({ status: 200, description: '成员移除成功。' })
  removeMember(@Param('id') id: string, @Param('userId') userId: string) {
    return this.teamsService.removeMember(+id, +userId);
  }
}
