# Docker 部署方案

## 1. Dockerfile 编写方案

### 后端 (packages/backend/Dockerfile)
```dockerfile
# Build Stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma/
RUN npm install
COPY . .
RUN npx prisma generate
RUN npm run build

# Run Stage
FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/prisma ./prisma

EXPOSE 3000
CMD ["npm", "run", "start:prod"]
```

### 前端 (packages/frontend/Dockerfile)
```dockerfile
# Build Stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Serve Stage (Nginx)
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 2. Docker Compose 配置方案

`docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - taskflow-net

  backend:
    build: ./packages/backend
    environment:
      DATABASE_URL: postgres://${POSTGRES_USER}:${POSTGRES_PASSWORD}@postgres:5432/${POSTGRES_DB}?schema=public
      JWT_SECRET: ${JWT_SECRET}
    ports:
      - "3000:3000"
    depends_on:
      - postgres
    networks:
      - taskflow-net

  frontend:
    build: ./packages/frontend
    ports:
      - "80:80"
    networks:
      - taskflow-net

networks:
  taskflow-net:

volumes:
  postgres_data:
```

## 3. 部署流程

1.  **构建镜像**：
    ```bash
    docker-compose -f docker-compose.prod.yml build
    ```

2.  **启动服务**：
    ```bash
    docker-compose -f docker-compose.prod.yml up -d
    ```

3.  **数据库迁移**：
    在容器启动后，需要执行 Prisma Migration。
    ```bash
    docker-compose -f docker-compose.prod.yml exec backend npx prisma migrate deploy
    ```

4.  **访问服务**：
    *   前端访问：`http://localhost` (或服务器 IP)
    *   后端 API：`http://localhost:3000`
