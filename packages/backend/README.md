# TaskFlow Backend (后端服务)

TaskFlow 的后端服务，基于 [NestJS](https://nestjs.com/) 框架构建，使用 PostgreSQL 作为数据库，Prisma 作为 ORM。

## 🛠 技术栈

- **框架**: NestJS (TypeScript)
- **数据库**: PostgreSQL
- **ORM**: Prisma
- **认证**: JWT (JSON Web Tokens)
- **API 规范**: RESTful API

## 📂 目录结构与逻辑划分

后端代码位于 `src` 目录下，采用模块化设计。每个主要功能域都有自己的模块（Module）、控制器（Controller）和服务（Service）。

```
src/
├── app.module.ts          # 根模块，负责聚合所有子模块
├── main.ts                # 应用程序入口点
├── prisma/                # 数据库连接模块
│   └── prisma.service.ts  # 封装 PrismaClient，提供数据库访问
├── auth/                  # 认证模块
│   ├── auth.controller.ts # 处理登录注册 API
│   ├── auth.service.ts    # 实现登录逻辑、Token 生成
│   └── jwt.strategy.ts    # JWT 验证策略 (Passport)
├── users/                 # 用户模块
│   ├── users.controller.ts
│   └── users.service.ts   # 用户数据的 CRUD
├── teams/                 # 团队模块
│   ├── teams.controller.ts
│   └── teams.service.ts   # 团队创建、成员管理
├── tasks/                 # 任务核心模块
│   ├── tasks.controller.ts
│   └── tasks.service.ts   # 任务创建、更新、分配、状态流转
└── sections/              # 任务分组模块
    ├── sections.controller.ts
    └── sections.service.ts # 自定义任务分组（看板列）管理
```

## 🧩 核心功能模块详解

### 1. 认证模块 (Auth Module)
- **功能**: 处理用户注册、登录。
- **逻辑**: 使用 `Passport` 和 `JWT` 策略。登录成功后签发 Token，后续请求需在 Header 中携带 `Authorization: Bearer <token>`。

### 2. 用户模块 (Users Module)
- **功能**: 管理用户信息。
- **关联**: 用户是所有操作的主体，可以创建团队、被分配任务。

### 3. 团队模块 (Teams Module)
- **功能**: 实现多租户/多团队协作的基础。
- **逻辑**:
  - 用户可以创建团队。
  - 用户可以加入团队（通过成员关系 `TeamMember`）。
  - 任务和分组都归属于特定的团队。

### 4. 任务模块 (Tasks Module)
- **功能**: 核心业务逻辑。
- **特性**:
  - **状态管理**: 待办 (TODO) -> 进行中 (IN_PROGRESS) -> 已完成 (DONE)。
  - **人员关联**: 支持分配给多个负责人 (Assignees)，关注者 (Followers)。
  - **层级关系**: 支持子任务 (Subtasks)。
  - **分组关联**: 任务可以归属于某个自定义分组 (`Section`)。

### 5. 分组模块 (Sections Module)
- **功能**: 支持看板视图中的自定义列（如：待办事项、设计中、测试中）。
- **逻辑**: 分组归属于团队，任务归属于分组。这允许团队自定义他们的工作流看板。

## 🚀 快速开始

### 1. 环境准备
确保本地已安装：
- Node.js (v18+)
- PostgreSQL 数据库

### 2. 安装依赖
```bash
npm install
```

### 3. 配置环境变量
复制 `.env.example` (如果有) 或创建 `.env` 文件，配置数据库连接：
```env
DATABASE_URL="postgresql://user:password@localhost:5432/taskflow?schema=public"
JWT_SECRET="your-secret-key"
```

### 4. 数据库迁移
使用 Prisma 同步数据库结构：
```bash
npx prisma migrate dev
```

### 5. 启动服务
```bash
# 开发模式
npm run start:dev

# 生产模式构建
npm run build
npm run start:prod
```

## 📝 API 文档
启动服务后，API 默认运行在 `http://localhost:3000`。
主要端点：
- `POST /auth/login` - 登录
- `POST /auth/register` - 注册
- `GET /tasks` - 获取任务列表
- `GET /teams` - 获取团队列表
