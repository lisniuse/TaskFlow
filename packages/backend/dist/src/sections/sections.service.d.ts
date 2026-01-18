import { CreateSectionDto } from './dto/create-section.dto';
import { UpdateSectionDto } from './dto/update-section.dto';
import { PrismaService } from '../prisma/prisma.service';
export declare class SectionsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createSectionDto: CreateSectionDto): import("@prisma/client").Prisma.Prisma__TaskSectionClient<{
        createdAt: Date;
        updatedAt: Date;
        id: number;
        name: string;
        teamId: number;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findAll(teamId?: number): import("@prisma/client").Prisma.PrismaPromise<({
        tasks: {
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
    } & {
        createdAt: Date;
        updatedAt: Date;
        id: number;
        name: string;
        teamId: number;
    })[]>;
    findOne(id: number): import("@prisma/client").Prisma.Prisma__TaskSectionClient<{
        createdAt: Date;
        updatedAt: Date;
        id: number;
        name: string;
        teamId: number;
    } | null, null, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: number, updateSectionDto: UpdateSectionDto): import("@prisma/client").Prisma.Prisma__TaskSectionClient<{
        createdAt: Date;
        updatedAt: Date;
        id: number;
        name: string;
        teamId: number;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(id: number): import("@prisma/client").Prisma.Prisma__TaskSectionClient<{
        createdAt: Date;
        updatedAt: Date;
        id: number;
        name: string;
        teamId: number;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
}
