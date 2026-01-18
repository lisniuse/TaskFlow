import { Test, TestingModule } from '@nestjs/testing';
import { TeamsService } from './teams.service';
import { PrismaService } from '../prisma/prisma.service';

const mockPrismaService = {
  team: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  teamMember: {
    create: jest.fn(),
    delete: jest.fn(),
  },
};

describe('TeamsService', () => {
  let service: TeamsService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TeamsService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<TeamsService>(TeamsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a team and add creator as member', async () => {
      const createTeamDto = { name: 'Test Team', description: 'Test Description' };
      const userId = 1;
      const expectedTeam = { id: 1, ...createTeamDto, creatorId: userId };
      
      mockPrismaService.team.create.mockResolvedValue(expectedTeam);

      const result = await service.create(createTeamDto, userId);

      expect(prisma.team.create).toHaveBeenCalledWith({
        data: {
          ...createTeamDto,
          creatorId: userId,
          members: {
            create: {
              userId: userId,
            },
          },
        },
        include: { members: true },
      });
      expect(result).toEqual(expectedTeam);
    });
  });

  describe('findAll', () => {
    it('should return all teams for a user', async () => {
      const userId = 1;
      const teams = [{ id: 1, name: 'Team 1' }, { id: 2, name: 'Team 2' }];
      mockPrismaService.team.findMany.mockResolvedValue(teams);

      const result = await service.findAll(userId);

      expect(prisma.team.findMany).toHaveBeenCalledWith({
        where: {
          members: {
            some: { userId: userId },
          },
        },
        include: {
          members: {
            include: {
              user: { select: { id: true, username: true, email: true } },
            },
          },
          creator: {
            select: { id: true, username: true },
          },
        },
      });
      expect(result).toEqual(teams);
    });
  });

  describe('addMember', () => {
    it('should add a member to the team', async () => {
      const teamId = 1;
      const userId = 2;
      mockPrismaService.teamMember.create.mockResolvedValue({ teamId, userId });

      await service.addMember(teamId, userId);

      expect(prisma.teamMember.create).toHaveBeenCalledWith({
        data: { teamId, userId },
      });
    });
  });
});
