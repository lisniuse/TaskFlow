import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';
import * as bcrypt from 'bcrypt';

describe('AuthController (e2e)', () => {
  let app: INestApplication;
  let prismaService: PrismaService;

  const mockPrismaService = {
    user: {
      create: jest.fn(),
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
    .overrideProvider(PrismaService)
    .useValue(mockPrismaService)
    .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    
    prismaService = moduleFixture.get<PrismaService>(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  it('/auth/register (POST)', async () => {
    const registerDto = {
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123',
    };

    mockPrismaService.user.create.mockResolvedValue({
      id: 1,
      ...registerDto,
      password: 'hashedPassword',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return request(app.getHttpServer())
      .post('/auth/register')
      .send(registerDto)
      .expect(201)
      .expect((res) => {
        expect(res.body.id).toEqual(1);
        expect(res.body.email).toEqual(registerDto.email);
        expect(res.body.password).not.toEqual(registerDto.password);
      });
  });

  it('/auth/login (POST)', async () => {
    const loginDto = {
      email: 'test@example.com',
      password: 'password123',
    };

    const hashedPassword = await bcrypt.hash(loginDto.password, 10);

    mockPrismaService.user.findUnique.mockResolvedValue({
      id: 1,
      email: loginDto.email,
      username: 'testuser',
      password: hashedPassword,
    });

    return request(app.getHttpServer())
      .post('/auth/login')
      .send(loginDto)
      .expect(201)
      .expect((res) => {
        expect(res.body.access_token).toBeDefined();
        expect(res.body.user).toBeDefined();
        expect(res.body.user.email).toEqual(loginDto.email);
      });
  });
});
