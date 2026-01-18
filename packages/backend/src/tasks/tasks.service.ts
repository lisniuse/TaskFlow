import { Injectable } from '@nestjs/common';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { PrismaService } from '../prisma/prisma.service';
import { TaskStatus, HistoryActionType, Task } from '@prisma/client';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async create(createTaskDto: CreateTaskDto, userId: number) {
    // Extract relation IDs
    const { assigneeIds, followerIds, ...data } = createTaskDto;
    
    const task = await this.prisma.task.create({
      data: {
        ...data,
        creatorId: userId,
        assignees: {
          connect: assigneeIds?.map(id => ({ id })) || [],
        },
        followers: {
          connect: followerIds?.map(id => ({ id })) || [],
        },
        history: {
          create: {
            operatorId: userId,
            actionType: HistoryActionType.CREATE,
            content: JSON.stringify(data),
          }
        }
      },
      include: {
        assignees: true,
        followers: true,
      }
    });

    return task;
  }

  findAll(userId: number, query: any) {
    const where: any = {
        team: {
            members: {
                some: { userId }
            }
        }
    };

    if (query.teamId) where.teamId = +query.teamId;
    if (query.creatorId) where.creatorId = +query.creatorId;
    if (query.assigneeId) {
        where.assignees = { some: { id: +query.assigneeId } };
    }
    if (query.status) {
        where.status = query.status;
    }
    
    const orderBy: any = {};
    if (query.sortBy) {
        orderBy[query.sortBy] = query.sortOrder || 'asc';
    } else {
        orderBy.createdAt = 'desc';
    }

    return this.prisma.task.findMany({
      where,
      orderBy,
      include: {
        assignees: { select: { id: true, username: true } },
        creator: { select: { id: true, username: true } },
        _count: { select: { subTasks: true } }
      }
    });
  }

  findOne(id: number) {
    return this.prisma.task.findUnique({
      where: { id },
      include: {
        assignees: true,
        followers: true,
        subTasks: true,
        parentTask: true,
        history: {
            include: { operator: { select: { id: true, username: true } } },
            orderBy: { createdAt: 'desc' }
        }
      }
    });
  }

  async update(id: number, updateTaskDto: UpdateTaskDto, userId: number) {
     const { assigneeIds, followerIds, ...data } = updateTaskDto;

     const updateData: any = { ...data };
     if (assigneeIds) updateData.assignees = { set: assigneeIds.map(id => ({ id })) };
     if (followerIds) updateData.followers = { set: followerIds.map(id => ({ id })) };

     const task = await this.prisma.task.update({
        where: { id },
        data: {
            ...updateData,
            history: {
                create: {
                    operatorId: userId,
                    actionType: HistoryActionType.UPDATE,
                    content: JSON.stringify(updateTaskDto),
                }
            }
        },
        include: { parentTask: true }
     });
     
     if (task.parentTaskId && task.status === TaskStatus.DONE) {
         await this.checkParentCompletion(task.parentTaskId, userId);
     }

     return task;
  }

  async checkParentCompletion(parentId: number, userId: number) {
      const parent = await this.prisma.task.findUnique({
          where: { id: parentId },
          include: { subTasks: true }
      });
      
      if (!parent) return;

      const allDone = parent.subTasks.every((t: Task) => t.status === TaskStatus.DONE);
      if (allDone && parent.status !== TaskStatus.DONE) {
          await this.prisma.task.update({
              where: { id: parentId },
              data: {
                  status: TaskStatus.DONE,
                  history: {
                      create: {
                          operatorId: userId,
                          actionType: HistoryActionType.STATUS_CHANGE,
                          content: 'Auto-completed because all subtasks are done',
                      }
                  }
              }
          });
          if (parent.parentTaskId) {
              await this.checkParentCompletion(parent.parentTaskId, userId);
          }
      }
  }

  async addComment(taskId: number, content: string, userId: number) {
      return this.prisma.taskHistory.create({
          data: {
              taskId,
              operatorId: userId,
              actionType: HistoryActionType.COMMENT,
              content,
          },
          include: { operator: { select: { id: true, username: true } } }
      });
  }

  remove(id: number) {
    return this.prisma.task.delete({ where: { id } });
  }
}
