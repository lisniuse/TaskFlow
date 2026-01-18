import { SectionsService } from './sections.service';
import { CreateSectionDto } from './dto/create-section.dto';
import { UpdateSectionDto } from './dto/update-section.dto';
export declare class SectionsController {
    private readonly sectionsService;
    constructor(sectionsService: SectionsService);
    create(createSectionDto: CreateSectionDto): import("@prisma/client").Prisma.Prisma__TaskSectionClient<{
        createdAt: Date;
        updatedAt: Date;
        id: number;
        name: string;
        teamId: number;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findAll(teamId?: string): import("@prisma/client").Prisma.PrismaPromise<({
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
    findOne(id: string): import("@prisma/client").Prisma.Prisma__TaskSectionClient<{
        createdAt: Date;
        updatedAt: Date;
        id: number;
        name: string;
        teamId: number;
    } | null, null, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, updateSectionDto: UpdateSectionDto): import("@prisma/client").Prisma.Prisma__TaskSectionClient<{
        createdAt: Date;
        updatedAt: Date;
        id: number;
        name: string;
        teamId: number;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(id: string): import("@prisma/client").Prisma.Prisma__TaskSectionClient<{
        createdAt: Date;
        updatedAt: Date;
        id: number;
        name: string;
        teamId: number;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
}
