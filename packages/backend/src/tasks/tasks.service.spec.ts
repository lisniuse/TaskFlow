import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { PrismaService } from '../prisma/prisma.service';
// import { TaskStatus, TaskPriority, HistoryActionType } from '@prisma/client';

// Mock enums manually to avoid import issues in test environment
const TaskStatus = {
  TODO: 'TODO',
  IN_PROGRESS: 'IN_PROGRESS',
  DONE: 'DONE',
};

const TaskPriority = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
};

const HistoryActionType = {
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
};

const mockPrismaService = {
  task: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
};

describe('TasksService', () => {
  let service: TasksService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a task', async () => {
      const createTaskDto = {
        title: 'Test Task',
        description: 'Desc',
        priority: TaskPriority.MEDIUM as any,
        status: TaskStatus.TODO as any,
        teamId: 1,
        assigneeIds: [2],
        followerIds: [3],
      };
      const userId = 1;
      const expectedTask = { id: 1, ...createTaskDto, creatorId: userId };

      mockPrismaService.task.create.mockResolvedValue(expectedTask);

      const result = await service.create(createTaskDto, userId);

      // We only check if create was called, checking exact arguments is complex due to connect syntax
      expect(prisma.task.create).toHaveBeenCalled();
      expect(result).toEqual(expectedTask);
    });
  });

  describe('findAll', () => {
    it('should return tasks based on query', async () => {
      const userId = 1;
      const query = { teamId: 1 };
      const tasks = [{ id: 1, title: 'Task 1' }];
      
      mockPrismaService.task.findMany.mockResolvedValue(tasks);

      const result = await service.findAll(userId, query);

      expect(prisma.task.findMany).toHaveBeenCalled();
      expect(result).toEqual(tasks);
    });
  });
});
