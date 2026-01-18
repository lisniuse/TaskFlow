import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { AddCommentDto } from './dto/add-comment.dto';
export declare class TasksController {
    private readonly tasksService;
    constructor(tasksService: TasksService);
    create(createTaskDto: CreateTaskDto, req: any): Promise<{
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
    findAll(req: any, teamId?: string, creatorId?: string, assigneeId?: string, sortBy?: string): import("@prisma/client").Prisma.PrismaPromise<({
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
    findOne(id: string): import("@prisma/client").Prisma.Prisma__TaskClient<({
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
    update(id: string, updateTaskDto: UpdateTaskDto, req: any): Promise<{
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
    remove(id: string): import("@prisma/client").Prisma.Prisma__TaskClient<{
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
    addComment(id: string, addCommentDto: AddCommentDto, req: any): Promise<{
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
}
