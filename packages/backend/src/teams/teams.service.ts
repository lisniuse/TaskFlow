import { Injectable } from '@nestjs/common';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TeamsService {
  constructor(private prisma: PrismaService) {}

  create(createTeamDto: CreateTeamDto, userId: number) {
    return this.prisma.team.create({
      data: {
        ...createTeamDto,
        creatorId: userId,
        members: {
          create: {
            userId: userId,
          }
        }
      },
      include: { members: true },
    });
  }

  findAll(userId: number) {
    return this.prisma.team.findMany({
      where: {
        members: {
          some: {
            userId: userId,
          },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: { id: true, username: true, email: true }
            }
          }
        },
        creator: {
          select: { id: true, username: true }
        }
      }
    });
  }

  findOne(id: number) {
    return this.prisma.team.findUnique({
      where: { id },
      include: {
        members: {
          include: {
            user: { select: { id: true, username: true, email: true } }
          }
        }
      }
    });
  }

  async addMember(teamId: number, userId: number) {
    return this.prisma.teamMember.create({
      data: {
        teamId,
        userId,
      },
    });
  }

  async removeMember(teamId: number, userId: number) {
    return this.prisma.teamMember.delete({
      where: {
        teamId_userId: {
          teamId,
          userId,
        },
      },
    });
  }

  update(id: number, updateTeamDto: UpdateTeamDto) {
    return this.prisma.team.update({
      where: { id },
      data: updateTeamDto,
    });
  }

  remove(id: number) {
    return this.prisma.team.delete({ where: { id } });
  }
}
