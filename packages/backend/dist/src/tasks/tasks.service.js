"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TasksService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let TasksService = class TasksService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createTaskDto, userId) {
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
                        actionType: client_1.HistoryActionType.CREATE,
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
    findAll(userId, query) {
        const where = {
            team: {
                members: {
                    some: { userId }
                }
            }
        };
        if (query.teamId)
            where.teamId = +query.teamId;
        if (query.creatorId)
            where.creatorId = +query.creatorId;
        if (query.assigneeId) {
            where.assignees = { some: { id: +query.assigneeId } };
        }
        if (query.status) {
            where.status = query.status;
        }
        const orderBy = {};
        if (query.sortBy) {
            orderBy[query.sortBy] = query.sortOrder || 'asc';
        }
        else {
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
    findOne(id) {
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
    async update(id, updateTaskDto, userId) {
        const { assigneeIds, followerIds, ...data } = updateTaskDto;
        const updateData = { ...data };
        if (assigneeIds)
            updateData.assignees = { set: assigneeIds.map(id => ({ id })) };
        if (followerIds)
            updateData.followers = { set: followerIds.map(id => ({ id })) };
        const task = await this.prisma.task.update({
            where: { id },
            data: {
                ...updateData,
                history: {
                    create: {
                        operatorId: userId,
                        actionType: client_1.HistoryActionType.UPDATE,
                        content: JSON.stringify(updateTaskDto),
                    }
                }
            },
            include: { parentTask: true }
        });
        if (task.parentTaskId && task.status === client_1.TaskStatus.DONE) {
            await this.checkParentCompletion(task.parentTaskId, userId);
        }
        return task;
    }
    async checkParentCompletion(parentId, userId) {
        const parent = await this.prisma.task.findUnique({
            where: { id: parentId },
            include: { subTasks: true }
        });
        if (!parent)
            return;
        const allDone = parent.subTasks.every((t) => t.status === client_1.TaskStatus.DONE);
        if (allDone && parent.status !== client_1.TaskStatus.DONE) {
            await this.prisma.task.update({
                where: { id: parentId },
                data: {
                    status: client_1.TaskStatus.DONE,
                    history: {
                        create: {
                            operatorId: userId,
                            actionType: client_1.HistoryActionType.STATUS_CHANGE,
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
    async addComment(taskId, content, userId) {
        return this.prisma.taskHistory.create({
            data: {
                taskId,
                operatorId: userId,
                actionType: client_1.HistoryActionType.COMMENT,
                content,
            },
            include: { operator: { select: { id: true, username: true } } }
        });
    }
    remove(id) {
        return this.prisma.task.delete({ where: { id } });
    }
};
exports.TasksService = TasksService;
exports.TasksService = TasksService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TasksService);
//# sourceMappingURL=tasks.service.js.map