# TaskFlow

一个受飞书（Lark）启发的待办事项系统，基于 Nest.js 和 React 构建。

## 前置要求

- Node.js (v18+)
- Docker & Docker Compose

## 安装与设置

1.  **安装依赖**
    ```bash
    cd packages/backend && npm install
    cd packages/frontend && npm install
    ```

2.  **启动数据库**
    ```bash
    docker-compose up -d
    ```

3.  **设置后端**
    ```bash
    cd packages/backend
    # 确保 .env 文件中包含 DATABASE_URL="postgresql://taskflow:password@127.0.0.1:5433/taskflow?schema=public"
    npx prisma migrate dev --name init
    npm run start:dev
    ```

4.  **设置前端**
    ```bash
    cd packages/frontend
    npm run dev
    ```

5.  **访问应用**
    - 前端地址: http://localhost:5173
    - 后端 API: http://localhost:3000/api

## 功能特性

- 用户认证 (登录/注册)
- 团队管理 (创建团队, 邀请成员)
- 任务管理 (创建, 更新, 删除, 子任务)
- 任务历史与评论
- 任务筛选与排序

## 文档

- [Schema 设计](docs/schema.md)
- [Docker 部署](docs/docker-deployment.md)
- [提醒功能规划](docs/reminders.md)
- [重复任务规划](docs/recurring.md)
