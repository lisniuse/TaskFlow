import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { PrismaService } from '../prisma/prisma.service';
export declare class TasksService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createTaskDto: CreateTaskDto, userId: number): Promise<{
        assignees: {
            username: string;
            email: string;
            password: string;
            createdAt: Date;
            updatedAt: Date;
            id: number;
        }[];
        followers: {
            username: string;
            email: string;
            password: string;
            createdAt: Date;
            updatedAt: Date;
            id: number;
        }[];
    } & {
        description: string | null;
        title: string;
        createdAt: Date;
        updatedAt: Date;
        id: number;
        creatorId: number;
        teamId: number;
        dueDate: Date | null;
        parentTaskId: number | null;
        status: import("@prisma/client").$Enums.TaskStatus;
        sectionId: number | null;
    }>;
    findAll(userId: number, query: any): import("@prisma/client").Prisma.PrismaPromise<({
        _count: {
            subTasks: number;
        };
        creator: {
            username: string;
            id: number;
        };
        assignees: {
            username: string;
            id: number;
        }[];
    } & {
        description: string | null;
        title: string;
        createdAt: Date;
        updatedAt: Date;
        id: number;
        creatorId: number;
        teamId: number;
        dueDate: Date | null;
        parentTaskId: number | null;
        status: import("@prisma/client").$Enums.TaskStatus;
        sectionId: number | null;
    })[]>;
    findOne(id: number): import("@prisma/client").Prisma.Prisma__TaskClient<({
        parentTask: {
            description: string | null;
            title: string;
            createdAt: Date;
            updatedAt: Date;
            id: number;
            creatorId: number;
            teamId: number;
            dueDate: Date | null;
            parentTaskId: number | null;
            status: import("@prisma/client").$Enums.TaskStatus;
            sectionId: number | null;
        } | null;
        subTasks: {
            description: string | null;
            title: string;
            createdAt: Date;
            updatedAt: Date;
            id: number;
            creatorId: number;
            teamId: number;
            dueDate: Date | null;
            parentTaskId: number | null;
            status: import("@prisma/client").$Enums.TaskStatus;
            sectionId: number | null;
        }[];
        assignees: {
            username: string;
            email: string;
            password: string;
            createdAt: Date;
            updatedAt: Date;
            id: number;
        }[];
        followers: {
            username: string;
            email: string;
            password: string;
            createdAt: Date;
            updatedAt: Date;
            id: number;
        }[];
        history: ({
            operator: {
                username: string;
                id: number;
            };
        } & {
            createdAt: Date;
            id: number;
            content: string | null;
            actionType: import("@prisma/client").$Enums.HistoryActionType;
            operatorId: number;
            taskId: number;
        })[];
    } & {
        description: string | null;
        title: string;
        createdAt: Date;
        updatedAt: Date;
        id: number;
        creatorId: number;
        teamId: number;
        dueDate: Date | null;
        parentTaskId: number | null;
        status: import("@prisma/client").$Enums.TaskStatus;
        sectionId: number | null;
    }) | null, null, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: number, updateTaskDto: UpdateTaskDto, userId: number): Promise<{
        parentTask: {
            description: string | null;
            title: string;
            createdAt: Date;
            updatedAt: Date;
            id: number;
            creatorId: number;
            teamId: number;
            dueDate: Date | null;
            parentTaskId: number | null;
            status: import("@prisma/client").$Enums.TaskStatus;
            sectionId: number | null;
        } | null;
    } & {
        description: string | null;
        title: string;
        createdAt: Date;
        updatedAt: Date;
        id: number;
        creatorId: number;
        teamId: number;
        dueDate: Date | null;
        parentTaskId: number | null;
        status: import("@prisma/client").$Enums.TaskStatus;
        sectionId: number | null;
    }>;
    checkParentCompletion(parentId: number, userId: number): Promise<void>;
    addComment(taskId: number, content: string, userId: number): Promise<{
        operator: {
            username: string;
            id: number;
        };
    } & {
        createdAt: Date;
        id: number;
        content: string | null;
        actionType: import("@prisma/client").$Enums.HistoryActionType;
        operatorId: number;
        taskId: number;
    }>;
    remove(id: number): import("@prisma/client").Prisma.Prisma__TaskClient<{
        description: string | null;
        title: string;
        createdAt: Date;
        updatedAt: Date;
        id: number;
        creatorId: number;
        teamId: number;
        dueDate: Date | null;
        parentTaskId: number | null;
        status: import("@prisma/client").$Enums.TaskStatus;
        sectionId: number | null;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
}
