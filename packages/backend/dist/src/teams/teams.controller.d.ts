import { TeamsService } from './teams.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
export declare class TeamsController {
    private readonly teamsService;
    constructor(teamsService: TeamsService);
    create(createTeamDto: CreateTeamDto, req: any): import("@prisma/client").Prisma.Prisma__TeamClient<{
        members: {
            joinedAt: Date;
            userId: number;
            teamId: number;
        }[];
    } & {
        createdAt: Date;
        updatedAt: Date;
        id: number;
        name: string;
        creatorId: number;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findAll(req: any): import("@prisma/client").Prisma.PrismaPromise<({
        creator: {
            username: string;
            id: number;
        };
        members: ({
            user: {
                username: string;
                email: string;
                id: number;
            };
        } & {
            joinedAt: Date;
            userId: number;
            teamId: number;
        })[];
    } & {
        createdAt: Date;
        updatedAt: Date;
        id: number;
        name: string;
        creatorId: number;
    })[]>;
    findOne(id: string): import("@prisma/client").Prisma.Prisma__TeamClient<({
        members: ({
            user: {
                username: string;
                email: string;
                id: number;
            };
        } & {
            joinedAt: Date;
            userId: number;
            teamId: number;
        })[];
    } & {
        createdAt: Date;
        updatedAt: Date;
        id: number;
        name: string;
        creatorId: number;
    }) | null, null, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, updateTeamDto: UpdateTeamDto): import("@prisma/client").Prisma.Prisma__TeamClient<{
        createdAt: Date;
        updatedAt: Date;
        id: number;
        name: string;
        creatorId: number;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(id: string): import("@prisma/client").Prisma.Prisma__TeamClient<{
        createdAt: Date;
        updatedAt: Date;
        id: number;
        name: string;
        creatorId: number;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    addMember(id: string, userId: number): Promise<{
        joinedAt: Date;
        userId: number;
        teamId: number;
    }>;
    removeMember(id: string, userId: string): Promise<{
        joinedAt: Date;
        userId: number;
        teamId: number;
    }>;
}
