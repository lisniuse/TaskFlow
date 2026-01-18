import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { PrismaService } from '../prisma/prisma.service';
export declare class TeamsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(createTeamDto: CreateTeamDto, userId: number): import("@prisma/client").Prisma.Prisma__TeamClient<{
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
    findAll(userId: number): import("@prisma/client").Prisma.PrismaPromise<({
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
    findOne(id: number): import("@prisma/client").Prisma.Prisma__TeamClient<({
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
    addMember(teamId: number, userId: number): Promise<{
        joinedAt: Date;
        userId: number;
        teamId: number;
    }>;
    removeMember(teamId: number, userId: number): Promise<{
        joinedAt: Date;
        userId: number;
        teamId: number;
    }>;
    update(id: number, updateTeamDto: UpdateTeamDto): import("@prisma/client").Prisma.Prisma__TeamClient<{
        createdAt: Date;
        updatedAt: Date;
        id: number;
        name: string;
        creatorId: number;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(id: number): import("@prisma/client").Prisma.Prisma__TeamClient<{
        createdAt: Date;
        updatedAt: Date;
        id: number;
        name: string;
        creatorId: number;
    }, never, import("@prisma/client/runtime/client").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
}
