# 部署和文档实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 创建完整的部署配置和中文文档，提供 Docker Compose 一键启动、配置示例、使用指南和故障排除。

**Architecture:** 使用 Docker Compose 编排所有 MCP Server，提供统一的配置管理和文档结构。

**Tech Stack:** Docker, Docker Compose, Markdown, YAML

---

## 1. Docker Compose 配置

### 1.1 Task 1: 创建 Docker Compose 配置

**Files:**
- Create: `docker/docker-compose.yml`
- Create: `docker/docker-compose.prod.yml`
- Create: `docker/.env.example`

- [ ] **Step 1: 创建 docker-compose.yml**

```yaml
# docker/docker-compose.yml
version: '3.8'

services:
  # 飞书 MCP Server
  feishu:
    build:
      context: ../packages/feishu
      dockerfile: Dockerfile
    container_name: cn-mcp-feishu
    restart: unless-stopped
    env_file:
      - .env
    environment:
      - NODE_ENV=development
    volumes:
      - feishu-logs:/app/logs
    networks:
      - cn-mcp-network
    healthcheck:
      test: ["CMD", "node", "-e", "process.exit(0)"]
      interval: 30s
      timeout: 3s
      start_period: 5s
      retries: 3

  # 钉钉 MCP Server
  dingtalk:
    build:
      context: ../packages/dingtalk
      dockerfile: Dockerfile
    container_name: cn-mcp-dingtalk
    restart: unless-stopped
    env_file:
      - .env
    environment:
      - NODE_ENV=development
    volumes:
      - dingtalk-logs:/app/logs
    networks:
      - cn-mcp-network
    healthcheck:
      test: ["CMD", "node", "-e", "process.exit(0)"]
      interval: 30s
      timeout: 3s
      start_period: 5s
      retries: 3

  # 企业微信 MCP Server
  wechat-work:
    build:
      context: ../packages/wechat-work
      dockerfile: Dockerfile
    container_name: cn-mcp-wechat-work
    restart: unless-stopped
    env_file:
      - .env
    environment:
      - NODE_ENV=development
    volumes:
      - wechat-work-logs:/app/logs
    networks:
      - cn-mcp-network
    healthcheck:
      test: ["CMD", "node", "-e", "process.exit(0)"]
      interval: 30s
      timeout: 3s
      start_period: 5s
      retries: 3

  # Notion MCP Server
  notion:
    build:
      context: ../packages/notion
      dockerfile: Dockerfile
    container_name: cn-mcp-notion
    restart: unless-stopped
    env_file:
      - .env
    environment:
      - NODE_ENV=development
    volumes:
      - notion-logs:/app/logs
    networks:
      - cn-mcp-network
    healthcheck:
      test: ["CMD", "node", "-e", "process.exit(0)"]
      interval: 30s
      timeout: 3s
      start_period: 5s
      retries: 3

  # GitHub MCP Server
  github:
    build:
      context: ../packages/github
      dockerfile: Dockerfile
    container_name: cn-mcp-github
    restart: unless-stopped
    env_file:
      - .env
    environment:
      - NODE_ENV=development
    volumes:
      - github-logs:/app/logs
    networks:
      - cn-mcp-network
    healthcheck:
      test: ["CMD", "node", "-e", "process.exit(0)"]
      interval: 30s
      timeout: 3s
      start_period: 5s
      retries: 3

  # GitLab MCP Server
  gitlab:
    build:
      context: ../packages/gitlab
      dockerfile: Dockerfile
    container_name: cn-mcp-gitlab
    restart: unless-stopped
    env_file:
      - .env
    environment:
      - NODE_ENV=development
    volumes:
      - gitlab-logs:/app/logs
    networks:
      - cn-mcp-network
    healthcheck:
      test: ["CMD", "node", "-e", "process.exit(0)"]
      interval: 30s
      timeout: 3s
      start_period: 5s
      retries: 3

  # MySQL MCP Server
  mysql:
    build:
      context: ../packages/mysql
      dockerfile: Dockerfile
    container_name: cn-mcp-mysql
    restart: unless-stopped
    env_file:
      - .env
    environment:
      - NODE_ENV=development
    volumes:
      - mysql-logs:/app/logs
    networks:
      - cn-mcp-network
    healthcheck:
      test: ["CMD", "node", "-e", "process.exit(0)"]
      interval: 30s
      timeout: 3s
      start_period: 5s
      retries: 3

  # PostgreSQL MCP Server
  postgresql:
    build:
      context: ../packages/postgresql
      dockerfile: Dockerfile
    container_name: cn-mcp-postgresql
    restart: unless-stopped
    env_file:
      - .env
    environment:
      - NODE_ENV=development
    volumes:
      - postgresql-logs:/app/logs
    networks:
      - cn-mcp-network
    healthcheck:
      test: ["CMD", "node", "-e", "process.exit(0)"]
      interval: 30s
      timeout: 3s
      start_period: 5s
      retries: 3

volumes:
  feishu-logs:
  dingtalk-logs:
  wechat-work-logs:
  notion-logs:
  github-logs:
  gitlab-logs:
  mysql-logs:
  postgresql-logs:

networks:
  cn-mcp-network:
    driver: bridge
```

- [ ] **Step 2: 创建 docker-compose.prod.yml**

```yaml
# docker/docker-compose.prod.yml
version: '3.8'

services:
  # 飞书 MCP Server
  feishu:
    build:
      context: ../packages/feishu
      dockerfile: Dockerfile
      target: production
    container_name: cn-mcp-feishu-prod
    restart: always
    env_file:
      - .env.prod
    environment:
      - NODE_ENV=production
    volumes:
      - feishu-logs:/app/logs
    networks:
      - cn-mcp-network
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M

  # 钉钉 MCP Server
  dingtalk:
    build:
      context: ../packages/dingtalk
      dockerfile: Dockerfile
      target: production
    container_name: cn-mcp-dingtalk-prod
    restart: always
    env_file:
      - .env.prod
    environment:
      - NODE_ENV=production
    volumes:
      - dingtalk-logs:/app/logs
    networks:
      - cn-mcp-network
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M

  # 企业微信 MCP Server
  wechat-work:
    build:
      context: ../packages/wechat-work
      dockerfile: Dockerfile
      target: production
    container_name: cn-mcp-wechat-work-prod
    restart: always
    env_file:
      - .env.prod
    environment:
      - NODE_ENV=production
    volumes:
      - wechat-work-logs:/app/logs
    networks:
      - cn-mcp-network
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M

  # Notion MCP Server
  notion:
    build:
      context: ../packages/notion
      dockerfile: Dockerfile
      target: production
    container_name: cn-mcp-notion-prod
    restart: always
    env_file:
      - .env.prod
    environment:
      - NODE_ENV=production
    volumes:
      - notion-logs:/app/logs
    networks:
      - cn-mcp-network
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M

  # GitHub MCP Server
  github:
    build:
      context: ../packages/github
      dockerfile: Dockerfile
      target: production
    container_name: cn-mcp-github-prod
    restart: always
    env_file:
      - .env.prod
    environment:
      - NODE_ENV=production
    volumes:
      - github-logs:/app/logs
    networks:
      - cn-mcp-network
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M

  # GitLab MCP Server
  gitlab:
    build:
      context: ../packages/gitlab
      dockerfile: Dockerfile
      target: production
    container_name: cn-mcp-gitlab-prod
    restart: always
    env_file:
      - .env.prod
    environment:
      - NODE_ENV=production
    volumes:
      - gitlab-logs:/app/logs
    networks:
      - cn-mcp-network
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M

  # MySQL MCP Server
  mysql:
    build:
      context: ../packages/mysql
      dockerfile: Dockerfile
      target: production
    container_name: cn-mcp-mysql-prod
    restart: always
    env_file:
      - .env.prod
    environment:
      - NODE_ENV=production
    volumes:
      - mysql-logs:/app/logs
    networks:
      - cn-mcp-network
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M

  # PostgreSQL MCP Server
  postgresql:
    build:
      context: ../packages/postgresql
      dockerfile: Dockerfile
      target: production
    container_name: cn-mcp-postgresql-prod
    restart: always
    env_file:
      - .env.prod
    environment:
      - NODE_ENV=production
    volumes:
      - postgresql-logs:/app/logs
    networks:
      - cn-mcp-network
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M

volumes:
  feishu-logs:
  dingtalk-logs:
  wechat-work-logs:
  notion-logs:
  github-logs:
  gitlab-logs:
  mysql-logs:
  postgresql-logs:

networks:
  cn-mcp-network:
    driver: bridge
```

- [ ] **Step 3: 创建 .env.example**

```bash
# docker/.env.example
# 飞书配置
FEISHU_APP_ID=your_feishu_app_id
FEISHU_APP_SECRET=your_feishu_app_secret
FEISHU_REDIRECT_URI=http://localhost:3000/callback
FEISHU_API_BASE_URL=https://open.feishu.cn/open-apis
FEISHU_API_TIMEOUT=30000
FEISHU_LOG_LEVEL=info
FEISHU_CACHE_ENABLED=true
FEISHU_CACHE_TTL=300000

# 钉钉配置
DINGTALK_APP_ID=your_dingtalk_app_id
DINGTALK_APP_SECRET=your_dingtalk_app_secret
DINGTALK_REDIRECT_URI=http://localhost:3000/callback
DINGTALK_API_BASE_URL=https://oapi.dingtalk.com
DINGTALK_API_TIMEOUT=30000
DINGTALK_LOG_LEVEL=info
DINGTALK_CACHE_ENABLED=true
DINGTALK_CACHE_TTL=300000

# 企业微信配置
WECHAT_WORK_CORP_ID=your_wechat_work_corp_id
WECHAT_WORK_AGENT_ID=your_wechat_work_agent_id
WECHAT_WORK_SECRET=your_wechat_work_secret
WECHAT_WORK_REDIRECT_URI=http://localhost:3000/callback
WECHAT_WORK_API_BASE_URL=https://qyapi.weixin.qq.com/cgi-bin
WECHAT_WORK_API_TIMEOUT=30000
WECHAT_WORK_LOG_LEVEL=info
WECHAT_WORK_CACHE_ENABLED=true
WECHAT_WORK_CACHE_TTL=300000

# Notion 配置
NOTION_API_KEY=your_notion_api_key
NOTION_API_BASE_URL=https://api.notion.com/v1
NOTION_API_TIMEOUT=30000
NOTION_LOG_LEVEL=info
NOTION_CACHE_ENABLED=true
NOTION_CACHE_TTL=300000

# GitHub 配置
GITHUB_TOKEN=your_github_token
GITHUB_API_BASE_URL=https://api.github.com
GITHUB_API_TIMEOUT=30000
GITHUB_LOG_LEVEL=info
GITHUB_CACHE_ENABLED=true
GITHUB_CACHE_TTL=300000

# GitLab 配置
GITLAB_TOKEN=your_gitlab_token
GITLAB_API_BASE_URL=https://gitlab.com/api/v4
GITLAB_API_TIMEOUT=30000
GITLAB_LOG_LEVEL=info
GITLAB_CACHE_ENABLED=true
GITLAB_CACHE_TTL=300000

# MySQL 配置
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your_mysql_password
MYSQL_DATABASE=your_mysql_database
MYSQL_CONNECTION_LIMIT=10
MYSQL_ACQUIRE_TIMEOUT=60000
MYSQL_TIMEOUT=60000
MYSQL_LOG_LEVEL=info
MYSQL_CACHE_ENABLED=true
MYSQL_CACHE_TTL=300000

# PostgreSQL 配置
POSTGRESQL_HOST=localhost
POSTGRESQL_PORT=5432
POSTGRESQL_USER=postgres
POSTGRESQL_PASSWORD=your_postgresql_password
POSTGRESQL_DATABASE=your_postgresql_database
POSTGRESQL_MAX=10
POSTGRESQL_IDLE_TIMEOUT_MILLIS=30000
POSTGRESQL_CONNECTION_TIMEOUT_MILLIS=2000
POSTGRESQL_LOG_LEVEL=info
POSTGRESQL_CACHE_ENABLED=true
POSTGRESQL_CACHE_TTL=300000
```

- [ ] **Step 4: 提交代码**

```bash
git add docker/
git commit -m "feat(docker): 创建 Docker Compose 配置"
```

## 2. 文档结构

### 2.1 Task 2: 创建总体文档

**Files:**
- Create: `docs/guides/getting-started.md`
- Create: `docs/guides/configuration.md`
- Create: `docs/guides/deployment.md`
- Create: `docs/guides/security.md`
- Create: `docs/troubleshooting/common-issues.md`
- Create: `docs/examples/claude-desktop.md`
- Create: `docs/examples/cursor-ide.md`
- Create: `docs/examples/chatgpt.md`
- Create: `docs/examples/vs-code.md`

- [ ] **Step 1: 创建快速开始指南**

```markdown
# 快速开始指南

本指南将帮助您快速上手 CN MCP Servers 项目，5 分钟内完成安装和配置。

## 前置条件

- Node.js 18.0 或更高版本
- Docker 和 Docker Compose（可选）
- 任一支持 MCP 协议的客户端（Claude Desktop、Cursor、ChatGPT、VS Code 等）

## 安装方式

### 方式一：使用 Docker Compose（推荐）

1. **克隆项目**

```bash
git clone https://github.com/your-username/cn-mcp-servers.git
cd cn-mcp-servers
```

2. **配置环境变量**

```bash
cp docker/.env.example docker/.env
```

编辑 `docker/.env` 文件，填入您的配置信息。

3. **启动服务**

```bash
cd docker
docker-compose up -d
```

4. **验证服务**

```bash
docker-compose ps
```

所有服务应该显示为 `running` 状态。

### 方式二：手动安装

1. **克隆项目**

```bash
git clone https://github.com/your-username/cn-mcp-servers.git
cd cn-mcp-servers
```

2. **安装依赖**

```bash
npm install
```

3. **构建项目**

```bash
npm run build
```

4. **配置环境变量**

复制各服务的 `.env.example` 文件为 `.env`，并填入配置信息。

5. **启动服务**

```bash
npm start
```

## 配置客户端

### Claude Desktop 配置

编辑 Claude Desktop 配置文件：

```json
{
  "mcpServers": {
    "feishu": {
      "command": "node",
      "args": ["/path/to/feishu/dist/index.js"],
      "env": {
        "FEISHU_APP_ID": "your_app_id",
        "FEISHU_APP_SECRET": "your_app_secret"
      }
    }
  }
}
```

### Cursor IDE 配置

编辑 Cursor IDE 配置文件：

```json
{
  "mcp": {
    "servers": {
      "feishu": {
        "command": "node",
        "args": ["/path/to/feishu/dist/index.js"],
        "env": {
          "FEISHU_APP_ID": "your_app_id",
          "FEISHU_APP_SECRET": "your_app_secret"
        }
      }
    }
  }
}
```

## 验证安装

1. 启动 MCP Server
2. 在客户端中调用工具
3. 检查日志输出

## 下一步

- [阅读配置指南](./configuration.md) 了解详细配置选项
- [阅读部署指南](./deployment.md) 了解生产环境部署
- [阅读安全指南](./security.md) 了解安全最佳实践
```

- [ ] **Step 2: 创建配置指南**

```markdown
# 配置指南

本指南详细介绍 CN MCP Servers 的配置选项和最佳实践。

## 环境变量配置

### 通用配置

所有 MCP Server 都支持以下通用配置：

| 变量名 | 描述 | 默认值 | 必填 |
|--------|------|--------|------|
| `LOG_LEVEL` | 日志级别 | `info` | 否 |
| `LOG_FILE` | 日志文件路径 | - | 否 |
| `CACHE_ENABLED` | 是否启用缓存 | `true` | 否 |
| `CACHE_TTL` | 缓存过期时间（毫秒） | `300000` | 否 |
| `API_TIMEOUT` | API 请求超时时间（毫秒） | `30000` | 否 |

### 飞书配置

| 变量名 | 描述 | 默认值 | 必填 |
|--------|------|--------|------|
| `FEISHU_APP_ID` | 飞书应用 ID | - | 是 |
| `FEISHU_APP_SECRET` | 飞书应用密钥 | - | 是 |
| `FEISHU_REDIRECT_URI` | OAuth 重定向 URI | - | 是 |
| `FEISHU_API_BASE_URL` | API 基础 URL | `https://open.feishu.cn/open-apis` | 否 |

### 钉钉配置

| 变量名 | 描述 | 默认值 | 必填 |
|--------|------|--------|------|
| `DINGTALK_APP_ID` | 钉钉应用 ID | - | 是 |
| `DINGTALK_APP_SECRET` | 钉钉应用密钥 | - | 是 |
| `DINGTALK_REDIRECT_URI` | OAuth 重定向 URI | - | 是 |
| `DINGTALK_API_BASE_URL` | API 基础 URL | `https://oapi.dingtalk.com` | 否 |

### 企业微信配置

| 变量名 | 描述 | 默认值 | 必填 |
|--------|------|--------|------|
| `WECHAT_WORK_CORP_ID` | 企业 ID | - | 是 |
| `WECHAT_WORK_AGENT_ID` | 应用 ID | - | 是 |
| `WECHAT_WORK_SECRET` | 应用密钥 | - | 是 |
| `WECHAT_WORK_REDIRECT_URI` | OAuth 重定向 URI | - | 是 |
| `WECHAT_WORK_API_BASE_URL` | API 基础 URL | `https://qyapi.weixin.qq.com/cgi-bin` | 否 |

### Notion 配置

| 变量名 | 描述 | 默认值 | 必填 |
|--------|------|--------|------|
| `NOTION_API_KEY` | Notion API Key | - | 是 |
| `NOTION_API_BASE_URL` | API 基础 URL | `https://api.notion.com/v1` | 否 |

### GitHub 配置

| 变量名 | 描述 | 默认值 | 必填 |
|--------|------|--------|------|
| `GITHUB_TOKEN` | GitHub Personal Access Token | - | 是 |
| `GITHUB_API_BASE_URL` | API 基础 URL | `https://api.github.com` | 否 |

### GitLab 配置

| 变量名 | 描述 | 默认值 | 必填 |
|--------|------|--------|------|
| `GITLAB_TOKEN` | GitLab Personal Access Token | - | 是 |
| `GITLAB_API_BASE_URL` | API 基础 URL | `https://gitlab.com/api/v4` | 否 |

### MySQL 配置

| 变量名 | 描述 | 默认值 | 必填 |
|--------|------|--------|------|
| `MYSQL_HOST` | MySQL 主机 | - | 是 |
| `MYSQL_PORT` | MySQL 端口 | `3306` | 否 |
| `MYSQL_USER` | MySQL 用户名 | - | 是 |
| `MYSQL_PASSWORD` | MySQL 密码 | - | 是 |
| `MYSQL_DATABASE` | MySQL 数据库名 | - | 是 |
| `MYSQL_CONNECTION_LIMIT` | 连接池大小 | `10` | 否 |

### PostgreSQL 配置

| 变量名 | 描述 | 默认值 | 必填 |
|--------|------|--------|------|
| `POSTGRESQL_HOST` | PostgreSQL 主机 | - | 是 |
| `POSTGRESQL_PORT` | PostgreSQL 端口 | `5432` | 否 |
| `POSTGRESQL_USER` | PostgreSQL 用户名 | - | 是 |
| `POSTGRESQL_PASSWORD` | PostgreSQL 密码 | - | 是 |
| `POSTGRESQL_DATABASE` | PostgreSQL 数据库名 | - | 是 |
| `POSTGRESQL_MAX` | 连接池大小 | `10` | 否 |

## 配置文件

### 使用 .env 文件

推荐使用 `.env` 文件管理配置：

```bash
# 复制示例文件
cp .env.example .env

# 编辑配置
vi .env
```

### 使用环境变量

也可以直接设置环境变量：

```bash
export FEISHU_APP_ID=your_app_id
export FEISHU_APP_SECRET=your_app_secret
```

### 使用 Docker 环境变量

在 Docker Compose 中配置：

```yaml
services:
  feishu:
    environment:
      - FEISHU_APP_ID=your_app_id
      - FEISHU_APP_SECRET=your_app_secret
```

## 配置最佳实践

1. **不要将密钥提交到代码库**
   - 使用 `.env` 文件
   - 将 `.env` 添加到 `.gitignore`

2. **使用环境变量管理敏感信息**
   - 生产环境使用环境变量
   - 不要在代码中硬编码密钥

3. **定期轮换密钥**
   - 定期更新 API 密钥
   - 使用密钥管理服务

4. **使用配置验证**
   - 所有配置都经过 Zod 验证
   - 启动时会检查必填配置

## 高级配置

### 自定义 API 基础 URL

如果需要使用私有部署的 API 服务，可以自定义 API 基础 URL：

```env
FEISHU_API_BASE_URL=https://your-feishu-api.example.com
```

### 配置代理

如果需要通过代理访问 API，可以配置代理：

```env
HTTP_PROXY=http://proxy.example.com:8080
HTTPS_PROXY=http://proxy.example.com:8080
```

### 配置日志

支持多种日志级别：

- `error`: 只记录错误
- `warn`: 记录警告和错误
- `info`: 记录信息、警告和错误（默认）
- `debug`: 记录所有日志

```env
LOG_LEVEL=debug
LOG_FILE=./logs/app.log
```

### 配置缓存

缓存可以显著提高性能：

```env
CACHE_ENABLED=true
CACHE_TTL=300000  # 5 分钟
```

禁用缓存：

```env
CACHE_ENABLED=false
```
```

- [ ] **Step 3: 创建部署指南**

```markdown
# 部署指南

本指南介绍如何在生产环境部署 CN MCP Servers。

## 部署方式

### 方式一：Docker Compose 部署（推荐）

1. **准备环境**

确保服务器已安装 Docker 和 Docker Compose：

```bash
# 检查 Docker 版本
docker --version

# 检查 Docker Compose 版本
docker-compose --version
```

2. **克隆项目**

```bash
git clone https://github.com/your-username/cn-mcp-servers.git
cd cn-mcp-servers
```

3. **配置生产环境变量**

```bash
cp docker/.env.example docker/.env.prod
```

编辑 `docker/.env.prod` 文件，填入生产环境配置。

4. **启动生产服务**

```bash
cd docker
docker-compose -f docker-compose.prod.yml up -d
```

5. **验证部署**

```bash
# 查看服务状态
docker-compose -f docker-compose.prod.yml ps

# 查看日志
docker-compose -f docker-compose.prod.yml logs -f

# 健康检查
docker-compose -f docker-compose.prod.yml ps | grep healthy
```

### 方式二：手动部署

1. **准备环境**

确保服务器已安装 Node.js 18.0 或更高版本：

```bash
node --version
npm --version
```

2. **克隆项目**

```bash
git clone https://github.com/your-username/cn-mcp-servers.git
cd cn-mcp-servers
```

3. **安装依赖**

```bash
npm install
```

4. **构建项目**

```bash
npm run build
```

5. **配置环境变量**

```bash
# 复制各服务的环境变量示例
cp packages/feishu/.env.example packages/feishu/.env
cp packages/dingtalk/.env.example packages/dingtalk/.env
# ... 其他服务
```

编辑各服务的 `.env` 文件，填入生产环境配置。

6. **启动服务**

使用 PM2 管理进程：

```bash
# 安装 PM2
npm install -g pm2

# 启动服务
pm2 start packages/feishu/dist/index.js --name feishu-mcp-server
pm2 start packages/dingtalk/dist/index.js --name dingtalk-mcp-server
# ... 其他服务

# 保存进程列表
pm2 save

# 设置开机自启
pm2 startup
```

### 方式三：Kubernetes 部署

1. **创建命名空间**

```bash
kubectl create namespace cn-mcp-servers
```

2. **创建配置**

```bash
# 创建 ConfigMap
kubectl create configmap cn-mcp-config \
  --from-env-file=docker/.env.prod \
  -n cn-mcp-servers

# 创建 Secret
kubectl create secret generic cn-mcp-secret \
  --from-literal=FEISHU_APP_SECRET=your_secret \
  -n cn-mcp-servers
```

3. **部署服务**

```bash
kubectl apply -f k8s/ -n cn-mcp-servers
```

4. **验证部署**

```bash
kubectl get pods -n cn-mcp-servers
kubectl get services -n cn-mcp-servers
```

## 监控和日志

### 日志管理

Docker Compose 日志：

```bash
# 查看所有服务日志
docker-compose logs -f

# 查看特定服务日志
docker-compose logs -f feishu

# 查看最近 100 行日志
docker-compose logs --tail=100
```

PM2 日志：

```bash
# 查看所有服务日志
pm2 logs

# 查看特定服务日志
pm2 logs feishu-mcp-server

# 清空日志
pm2 flush
```

### 健康检查

所有服务都提供健康检查端点：

```bash
# Docker 健康检查
docker inspect --format='{{.State.Health.Status}}' cn-mcp-feishu

# HTTP 健康检查（如果服务提供 HTTP 端点）
curl http://localhost:3000/health
```

### 监控指标

建议使用以下监控工具：

- **Prometheus**: 收集指标数据
- **Grafana**: 可视化监控数据
- **AlertManager**: 告警管理

## 备份和恢复

### 备份配置

```bash
# 备份环境变量
cp docker/.env.prod docker/.env.prod.backup

# 备份 Docker Compose 配置
cp docker/docker-compose.prod.yml docker/docker-compose.prod.yml.backup
```

### 恢复配置

```bash
# 恢复环境变量
cp docker/.env.prod.backup docker/.env.prod

# 恢复 Docker Compose 配置
cp docker/docker-compose.prod.yml.backup docker/docker-compose.prod.yml
```

## 更新和升级

### 更新代码

```bash
# 拉取最新代码
git pull origin main

# 重新构建
npm run build

# 重启服务
pm2 restart all
```

### 更新 Docker 镜像

```bash
# 拉取最新代码
git pull origin main

# 重新构建镜像
docker-compose -f docker-compose.prod.yml build

# 重启服务
docker-compose -f docker-compose.prod.yml up -d
```

## 故障排除

### 服务无法启动

1. 检查环境变量配置
2. 检查端口是否被占用
3. 查看日志输出

### 连接超时

1. 检查网络连接
2. 检查防火墙设置
3. 增加超时时间配置

### 认证失败

1. 检查密钥配置
2. 确保密钥未过期
3. 检查权限设置

## 性能优化

### 调整连接池

根据负载调整连接池大小：

```env
# MySQL
MYSQL_CONNECTION_LIMIT=20

# PostgreSQL
POSTGRESQL_MAX=20
```

### 启用缓存

缓存可以显著提高性能：

```env
CACHE_ENABLED=true
CACHE_TTL=600000  # 10 分钟
```

### 调整超时时间

根据网络状况调整超时时间：

```env
API_TIMEOUT=60000  # 60 秒
```
```

- [ ] **Step 4: 创建安全指南**

```markdown
# 安全指南

本指南介绍 CN MCP Servers 的安全最佳实践。

## 核心安全原则

### 1. 不保存用户密钥

CN MCP Servers 的核心安全原则是**不保存用户密钥**。所有敏感信息通过环境变量配置，不存储在代码或配置文件中。

### 2. 最小权限原则

只申请必要的权限范围，避免过度授权。

### 3. 纵深防御

采用多层安全措施，包括认证、授权、加密、审计等。

## 认证和授权

### OAuth 2.0 授权

飞书、钉钉、企业微信等服务使用 OAuth 2.0 授权流程：

1. **获取授权码**
   - 用户访问授权链接
   - 用户授权应用
   - 获取授权码

2. **获取访问令牌**
   - 使用授权码获取访问令牌
   - 获取刷新令牌

3. **刷新令牌**
   - 访问令牌过期时使用刷新令牌
   - 获取新的访问令牌

### API Key 认证

Notion、GitHub、GitLab 等服务使用 API Key 认证：

1. **生成 API Key**
   - 在服务后台生成 API Key
   - 设置权限范围

2. **配置 API Key**
   - 通过环境变量配置
   - 不要提交到代码库

### 数据库认证

MySQL、PostgreSQL 等服务使用用户名密码认证：

1. **创建专用用户**
   - 创建最小权限的数据库用户
   - 避免使用 root 用户

2. **配置连接**
   - 使用环境变量配置
   - 启用 SSL 连接

## 密钥管理

### 环境变量管理

使用环境变量管理敏感信息：

```bash
# 设置环境变量
export FEISHU_APP_SECRET=your_secret

# 使用 .env 文件
echo "FEISHU_APP_SECRET=your_secret" >> .env
```

### 密钥轮换

定期轮换密钥：

1. **生成新密钥**
   - 在服务后台生成新密钥
   - 保留旧密钥一段时间

2. **更新配置**
   - 更新环境变量
   - 重启服务

3. **删除旧密钥**
   - 确认新密钥工作正常
   - 删除旧密钥

### 密钥存储

使用密钥管理服务：

- **AWS Secrets Manager**
- **Azure Key Vault**
- **HashiCorp Vault**
- **Docker Secrets**

## 网络安全

### 防火墙配置

只开放必要的端口：

```bash
# 只允许本地访问
ufw allow from 127.0.0.1 to any port 3000

# 只允许特定 IP 访问
ufw allow from 192.168.1.0/24 to any port 3000
```

### SSL/TLS 加密

启用 HTTPS：

```yaml
# Nginx 配置
server {
    listen 443 ssl;
    server_name your-domain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    location / {
        proxy_pass http://localhost:3000;
    }
}
```

### 网络隔离

使用 Docker 网络隔离：

```yaml
networks:
  cn-mcp-network:
    driver: bridge
    internal: true  # 禁止外部访问
```

## 数据安全

### 传输加密

所有 API 调用使用 HTTPS：

```env
FEISHU_API_BASE_URL=https://open.feishu.cn/open-apis
DINGTALK_API_BASE_URL=https://oapi.dingtalk.com
```

### 存储加密

敏感数据加密存储：

```javascript
// 使用加密库
const crypto = require('crypto');

function encrypt(text, secret) {
  const cipher = crypto.createCipher('aes-256-cbc', secret);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return encrypted;
}
```

### 数据脱敏

日志中的敏感信息脱敏：

```javascript
function maskSensitiveData(data) {
  return {
    ...data,
    password: '***',
    token: '***',
    secret: '***',
  };
}
```

## 审计日志

### 记录关键操作

记录所有关键操作：

```javascript
logger.info('用户登录', {
  userId: user.id,
  ip: req.ip,
  timestamp: new Date().toISOString(),
});
```

### 日志存储

安全存储日志：

- 使用集中式日志系统
- 加密存储日志
- 设置日志保留策略

### 日志分析

定期分析日志：

- 检测异常行为
- 识别安全威胁
- 生成安全报告

## 安全检查清单

### 部署前检查

- [ ] 所有密钥通过环境变量配置
- [ ] 不在代码中硬编码密钥
- [ ] 使用最小权限原则
- [ ] 启用 HTTPS
- [ ] 配置防火墙
- [ ] 启用审计日志

### 运行时检查

- [ ] 定期轮换密钥
- [ ] 监控异常行为
- [ ] 检查日志
- [ ] 更新依赖包
- [ ] 扫描安全漏洞

### 定期检查

- [ ] 安全审计
- [ ] 渗透测试
- [ ] 代码审查
- [ ] 依赖更新

## 安全事件响应

### 事件分类

- **高危**：密钥泄露、未授权访问
- **中危**：异常登录、权限提升
- **低危**：配置错误、日志异常

### 响应流程

1. **发现事件**
   - 监控系统告警
   - 用户报告
   - 日志分析

2. **评估影响**
   - 确定影响范围
   - 评估损失程度
   - 识别攻击路径

3. **采取措施**
   - 隔离受影响系统
   - 轮换密钥
   - 修复漏洞

4. **总结改进**
   - 分析原因
   - 改进措施
   - 更新文档

## 合规性

### 数据保护

遵守数据保护法规：

- **GDPR**（欧盟）
- **CCPA**（加州）
- **个人信息保护法**（中国）

### 安全标准

遵循安全标准：

- **OWASP Top 10**
- **CIS Benchmarks**
- **NIST Cybersecurity Framework**

### 审计要求

满足审计要求：

- 完整的审计日志
- 定期安全评估
- 合规性报告
```

- [ ] **Step 5: 创建常见问题解答**

```markdown
# 常见问题解答

本指南解答 CN MCP Servers 使用过程中的常见问题。

## 安装和配置

### Q: 如何安装 CN MCP Servers？

A: 有两种安装方式：

1. **Docker Compose 安装（推荐）**
   ```bash
   git clone https://github.com/your-username/cn-mcp-servers.git
   cd cn-mcp-servers/docker
   cp .env.example .env
   # 编辑 .env 文件
   docker-compose up -d
   ```

2. **手动安装**
   ```bash
   git clone https://github.com/your-username/cn-mcp-servers.git
   cd cn-mcp-servers
   npm install
   npm run build
   # 配置各服务的 .env 文件
   npm start
   ```

### Q: 如何配置飞书应用？

A: 飞书应用配置步骤：

1. 登录飞书开放平台
2. 创建企业自建应用
3. 获取 App ID 和 App Secret
4. 配置权限范围
5. 设置重定向 URL
6. 将配置填入 `.env` 文件

### Q: 如何获取 GitHub Token？

A: GitHub Token 获取步骤：

1. 登录 GitHub
2. 进入 Settings -> Developer settings -> Personal access tokens
3. 点击 "Generate new token"
4. 选择权限范围
5. 生成并复制 Token

### Q: 如何配置数据库连接？

A: 数据库连接配置：

```env
# MySQL
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=your_database

# PostgreSQL
POSTGRESQL_HOST=localhost
POSTGRESQL_PORT=5432
POSTGRESQL_USER=postgres
POSTGRESQL_PASSWORD=your_password
POSTGRESQL_DATABASE=your_database
```

## 使用问题

### Q: 如何在 Claude Desktop 中使用？

A: Claude Desktop 配置：

1. 打开 Claude Desktop 配置文件
2. 添加 MCP Server 配置
3. 重启 Claude Desktop

```json
{
  "mcpServers": {
    "feishu": {
      "command": "node",
      "args": ["/path/to/feishu/dist/index.js"],
      "env": {
        "FEISHU_APP_ID": "your_app_id",
        "FEISHU_APP_SECRET": "your_app_secret"
      }
    }
  }
}
```

### Q: 如何在 Cursor IDE 中使用？

A: Cursor IDE 配置：

1. 打开 Cursor IDE 设置
2. 找到 MCP 配置
3. 添加 Server 配置

```json
{
  "mcp": {
    "servers": {
      "feishu": {
        "command": "node",
        "args": ["/path/to/feishu/dist/index.js"],
        "env": {
          "FEISHU_APP_ID": "your_app_id",
          "FEISHU_APP_SECRET": "your_app_secret"
        }
      }
    }
  }
}
```

### Q: 如何调用 MCP 工具？

A: 在支持 MCP 的客户端中，直接描述需求即可：

- "帮我发送一条飞书消息给张三"
- "查看今天的钉钉日程"
- "创建一个 GitHub Issue"

### Q: 如何查看工具列表？

A: 在客户端中询问：

- "有哪些可用的工具？"
- "列出所有飞书工具"
- "帮我查看可用的 MCP 工具"

## 错误处理

### Q: 认证失败怎么办？

A: 认证失败的可能原因：

1. **密钥配置错误**
   - 检查 `.env` 文件中的密钥
   - 确保密钥没有多余的空格

2. **密钥过期**
   - 重新生成密钥
   - 更新 `.env` 文件

3. **权限不足**
   - 检查应用权限范围
   - 重新申请权限

### Q: 连接超时怎么办？

A: 连接超时的可能原因：

1. **网络问题**
   - 检查网络连接
   - 检查防火墙设置

2. **服务不可用**
   - 检查目标服务状态
   - 稍后重试

3. **超时配置过短**
   - 增加超时时间配置
   ```env
   API_TIMEOUT=60000
   ```

### Q: 权限不足怎么办？

A: 权限不足的解决方法：

1. **检查应用权限**
   - 登录服务后台
   - 检查应用权限范围

2. **申请更多权限**
   - 在服务后台申请权限
   - 等待审批

3. **使用管理员账号**
   - 使用有足够权限的账号
   - 重新生成密钥

### Q: 服务无法启动怎么办？

A: 服务无法启动的排查步骤：

1. **检查日志**
   ```bash
   # Docker 日志
   docker-compose logs feishu
   
   # PM2 日志
   pm2 logs feishu-mcp-server
   ```

2. **检查配置**
   - 验证 `.env` 文件
   - 检查必填配置项

3. **检查端口**
   ```bash
   # 检查端口占用
   lsof -i :3000
   
   # 更换端口
   PORT=3001 npm start
   ```

4. **检查依赖**
   ```bash
   # 重新安装依赖
   rm -rf node_modules
   npm install
   ```

## 性能优化

### Q: 如何提高响应速度？

A: 性能优化方法：

1. **启用缓存**
   ```env
   CACHE_ENABLED=true
   CACHE_TTL=300000
   ```

2. **调整连接池**
   ```env
   MYSQL_CONNECTION_LIMIT=20
   POSTGRESQL_MAX=20
   ```

3. **使用连接池**
   - 复用数据库连接
   - 减少连接开销

4. **优化查询**
   - 使用索引
   - 减少查询数据量

### Q: 如何减少内存占用？

A: 内存优化方法：

1. **调整 Node.js 内存限制**
   ```bash
   node --max-old-space-size=512 dist/index.js
   ```

2. **启用垃圾回收**
   ```bash
   node --expose-gc dist/index.js
   ```

3. **优化缓存策略**
   - 减少缓存大小
   - 缩短缓存过期时间

### Q: 如何处理高并发？

A: 高并发处理方法：

1. **使用负载均衡**
   ```yaml
   # Nginx 配置
   upstream mcp_servers {
     server 127.0.0.1:3000;
     server 127.0.0.1:3001;
   }
   ```

2. **水平扩展**
   - 增加服务实例
   - 使用 Docker Compose scale

3. **异步处理**
   - 使用消息队列
   - 异步执行耗时操作

## 安全问题

### Q: 如何保护密钥安全？

A: 密钥保护方法：

1. **使用环境变量**
   ```env
   FEISHU_APP_SECRET=your_secret
   ```

2. **使用密钥管理服务**
   - AWS Secrets Manager
   - Azure Key Vault

3. **定期轮换密钥**
   - 每月轮换一次
   - 及时撤销泄露的密钥

### Q: 如何防止 SQL 注入？

A: SQL 注入防护：

1. **使用参数化查询**
   ```javascript
   const [rows] = await pool.query('SELECT * FROM users WHERE id = ?', [userId]);
   ```

2. **使用 ORM**
   - Sequelize
   - TypeORM
   - Prisma

3. **输入验证**
   - 验证输入类型
   - 过滤特殊字符

### Q: 如何记录审计日志？

A: 审计日志配置：

1. **启用日志记录**
   ```env
   LOG_LEVEL=info
   LOG_FILE=./logs/audit.log
   ```

2. **记录关键操作**
   ```javascript
   logger.info('用户操作', {
     userId: user.id,
     action: 'login',
     ip: req.ip,
     timestamp: new Date().toISOString(),
   });
   ```

3. **日志分析**
   - 使用 ELK Stack
   - 定期分析日志

## 其他问题

### Q: 如何贡献代码？

A: 贡献代码步骤：

1. Fork 项目
2. 创建功能分支
3. 提交代码
4. 创建 Pull Request

### Q: 如何报告问题？

A: 报告问题步骤：

1. 访问 GitHub Issues
2. 创建新 Issue
3. 描述问题详情
4. 附上日志和截图

### Q: 如何获取帮助？

A: 获取帮助方式：

1. 查看文档
2. 搜索 GitHub Issues
3. 创建新 Issue
4. 联系维护者

### Q: 如何支持新服务？

A: 支持新服务步骤：

1. 创建新包
2. 实现 MCP Server
3. 添加测试
4. 更新文档
5. 提交 Pull Request
```

- [ ] **Step 6: 创建 Claude Desktop 配置示例**

```markdown
# Claude Desktop 配置示例

本指南介绍如何在 Claude Desktop 中配置 CN MCP Servers。

## 配置文件位置

Claude Desktop 配置文件位置：

- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Linux**: `~/.config/Claude/claude_desktop_config.json`

## 配置示例

### 飞书 MCP Server

```json
{
  "mcpServers": {
    "feishu": {
      "command": "node",
      "args": ["/path/to/cn-mcp-servers/packages/feishu/dist/index.js"],
      "env": {
        "FEISHU_APP_ID": "your_app_id",
        "FEISHU_APP_SECRET": "your_app_secret",
        "FEISHU_REDIRECT_URI": "http://localhost:3000/callback"
      }
    }
  }
}
```

### 钉钉 MCP Server

```json
{
  "mcpServers": {
    "dingtalk": {
      "command": "node",
      "args": ["/path/to/cn-mcp-servers/packages/dingtalk/dist/index.js"],
      "env": {
        "DINGTALK_APP_ID": "your_app_id",
        "DINGTALK_APP_SECRET": "your_app_secret",
        "DINGTALK_REDIRECT_URI": "http://localhost:3000/callback"
      }
    }
  }
}
```

### 企业微信 MCP Server

```json
{
  "mcpServers": {
    "wechat-work": {
      "command": "node",
      "args": ["/path/to/cn-mcp-servers/packages/wechat-work/dist/index.js"],
      "env": {
        "WECHAT_WORK_CORP_ID": "your_corp_id",
        "WECHAT_WORK_AGENT_ID": "your_agent_id",
        "WECHAT_WORK_SECRET": "your_secret",
        "WECHAT_WORK_REDIRECT_URI": "http://localhost:3000/callback"
      }
    }
  }
}
```

### Notion MCP Server

```json
{
  "mcpServers": {
    "notion": {
      "command": "node",
      "args": ["/path/to/cn-mcp-servers/packages/notion/dist/index.js"],
      "env": {
        "NOTION_API_KEY": "your_notion_api_key"
      }
    }
  }
}
```

### GitHub MCP Server

```json
{
  "mcpServers": {
    "github": {
      "command": "node",
      "args": ["/path/to/cn-mcp-servers/packages/github/dist/index.js"],
      "env": {
        "GITHUB_TOKEN": "your_github_token"
      }
    }
  }
}
```

### GitLab MCP Server

```json
{
  "mcpServers": {
    "gitlab": {
      "command": "node",
      "args": ["/path/to/cn-mcp-servers/packages/gitlab/dist/index.js"],
      "env": {
        "GITLAB_TOKEN": "your_gitlab_token"
      }
    }
  }
}
```

### MySQL MCP Server

```json
{
  "mcpServers": {
    "mysql": {
      "command": "node",
      "args": ["/path/to/cn-mcp-servers/packages/mysql/dist/index.js"],
      "env": {
        "MYSQL_HOST": "localhost",
        "MYSQL_PORT": "3306",
        "MYSQL_USER": "root",
        "MYSQL_PASSWORD": "your_password",
        "MYSQL_DATABASE": "your_database"
      }
    }
  }
}
```

### PostgreSQL MCP Server

```json
{
  "mcpServers": {
    "postgresql": {
      "command": "node",
      "args": ["/path/to/cn-mcp-servers/packages/postgresql/dist/index.js"],
      "env": {
        "POSTGRESQL_HOST": "localhost",
        "POSTGRESQL_PORT": "5432",
        "POSTGRESQL_USER": "postgres",
        "POSTGRESQL_PASSWORD": "your_password",
        "POSTGRESQL_DATABASE": "your_database"
      }
    }
  }
}
```

### 多服务配置

同时配置多个服务：

```json
{
  "mcpServers": {
    "feishu": {
      "command": "node",
      "args": ["/path/to/cn-mcp-servers/packages/feishu/dist/index.js"],
      "env": {
        "FEISHU_APP_ID": "your_app_id",
        "FEISHU_APP_SECRET": "your_app_secret"
      }
    },
    "dingtalk": {
      "command": "node",
      "args": ["/path/to/cn-mcp-servers/packages/dingtalk/dist/index.js"],
      "env": {
        "DINGTALK_APP_ID": "your_app_id",
        "DINGTALK_APP_SECRET": "your_app_secret"
      }
    },
    "github": {
      "command": "node",
      "args": ["/path/to/cn-mcp-servers/packages/github/dist/index.js"],
      "env": {
        "GITHUB_TOKEN": "your_github_token"
      }
    }
  }
}
```

## 使用 Docker 配置

如果使用 Docker 部署，配置方式略有不同：

```json
{
  "mcpServers": {
    "feishu": {
      "command": "docker",
      "args": [
        "exec",
        "cn-mcp-feishu",
        "node",
        "dist/index.js"
      ],
      "env": {
        "FEISHU_APP_ID": "your_app_id",
        "FEISHU_APP_SECRET": "your_app_secret"
      }
    }
  }
}
```

## 验证配置

1. 重启 Claude Desktop
2. 在对话中询问："有哪些可用的工具？"
3. Claude 应该列出所有配置的 MCP 工具

## 使用示例

配置完成后，可以这样使用：

- "帮我发送一条飞书消息给张三，内容是：明天下午3点开会"
- "查看今天的钉钉日程"
- "创建一个 GitHub Issue，标题是：修复登录bug"
- "查询 MySQL 数据库中的用户表"

## 故障排除

### 工具未显示

1. 检查配置文件路径是否正确
2. 检查 JSON 格式是否正确
3. 重启 Claude Desktop

### 工具调用失败

1. 检查环境变量配置
2. 查看 Claude Desktop 日志
3. 手动测试 MCP Server

### 权限错误

1. 检查应用权限
2. 重新生成密钥
3. 更新配置文件
```

- [ ] **Step 7: 创建 Cursor IDE 配置示例**

```markdown
# Cursor IDE 配置示例

本指南介绍如何在 Cursor IDE 中配置 CN MCP Servers。

## 配置文件位置

Cursor IDE 配置文件位置：

- **项目级别**: `.cursor/mcp.json`
- **用户级别**: `~/.cursor/mcp.json`

## 配置示例

### 飞书 MCP Server

```json
{
  "mcp": {
    "servers": {
      "feishu": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/feishu/dist/index.js"],
        "env": {
          "FEISHU_APP_ID": "your_app_id",
          "FEISHU_APP_SECRET": "your_app_secret",
          "FEISHU_REDIRECT_URI": "http://localhost:3000/callback"
        }
      }
    }
  }
}
```

### 钉钉 MCP Server

```json
{
  "mcp": {
    "servers": {
      "dingtalk": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/dingtalk/dist/index.js"],
        "env": {
          "DINGTALK_APP_ID": "your_app_id",
          "DINGTALK_APP_SECRET": "your_app_secret",
          "DINGTALK_REDIRECT_URI": "http://localhost:3000/callback"
        }
      }
    }
  }
}
```

### 企业微信 MCP Server

```json
{
  "mcp": {
    "servers": {
      "wechat-work": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/wechat-work/dist/index.js"],
        "env": {
          "WECHAT_WORK_CORP_ID": "your_corp_id",
          "WECHAT_WORK_AGENT_ID": "your_agent_id",
          "WECHAT_WORK_SECRET": "your_secret",
          "WECHAT_WORK_REDIRECT_URI": "http://localhost:3000/callback"
        }
      }
    }
  }
}
```

### Notion MCP Server

```json
{
  "mcp": {
    "servers": {
      "notion": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/notion/dist/index.js"],
        "env": {
          "NOTION_API_KEY": "your_notion_api_key"
        }
      }
    }
  }
}
```

### GitHub MCP Server

```json
{
  "mcp": {
    "servers": {
      "github": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/github/dist/index.js"],
        "env": {
          "GITHUB_TOKEN": "your_github_token"
        }
      }
    }
  }
}
```

### GitLab MCP Server

```json
{
  "mcp": {
    "servers": {
      "gitlab": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/gitlab/dist/index.js"],
        "env": {
          "GITLAB_TOKEN": "your_gitlab_token"
        }
      }
    }
  }
}
```

### MySQL MCP Server

```json
{
  "mcp": {
    "servers": {
      "mysql": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/mysql/dist/index.js"],
        "env": {
          "MYSQL_HOST": "localhost",
          "MYSQL_PORT": "3306",
          "MYSQL_USER": "root",
          "MYSQL_PASSWORD": "your_password",
          "MYSQL_DATABASE": "your_database"
        }
      }
    }
  }
}
```

### PostgreSQL MCP Server

```json
{
  "mcp": {
    "servers": {
      "postgresql": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/postgresql/dist/index.js"],
        "env": {
          "POSTGRESQL_HOST": "localhost",
          "POSTGRESQL_PORT": "5432",
          "POSTGRESQL_USER": "postgres",
          "POSTGRESQL_PASSWORD": "your_password",
          "POSTGRESQL_DATABASE": "your_database"
        }
      }
    }
  }
}
```

### 多服务配置

同时配置多个服务：

```json
{
  "mcp": {
    "servers": {
      "feishu": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/feishu/dist/index.js"],
        "env": {
          "FEISHU_APP_ID": "your_app_id",
          "FEISHU_APP_SECRET": "your_app_secret"
        }
      },
      "dingtalk": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/dingtalk/dist/index.js"],
        "env": {
          "DINGTALK_APP_ID": "your_app_id",
          "DINGTALK_APP_SECRET": "your_app_secret"
        }
      },
      "github": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/github/dist/index.js"],
        "env": {
          "GITHUB_TOKEN": "your_github_token"
        }
      }
    }
  }
}
```

## 使用 Docker 配置

如果使用 Docker 部署，配置方式略有不同：

```json
{
  "mcp": {
    "servers": {
      "feishu": {
        "command": "docker",
        "args": [
          "exec",
          "cn-mcp-feishu",
          "node",
          "dist/index.js"
        ],
        "env": {
          "FEISHU_APP_ID": "your_app_id",
          "FEISHU_APP_SECRET": "your_app_secret"
        }
      }
    }
  }
}
```

## 验证配置

1. 重启 Cursor IDE
2. 打开 AI 对话
3. 询问："有哪些可用的工具？"
4. Cursor 应该列出所有配置的 MCP 工具

## 使用示例

配置完成后，可以这样使用：

- "帮我发送一条飞书消息给张三，内容是：明天下午3点开会"
- "查看今天的钉钉日程"
- "创建一个 GitHub Issue，标题是：修复登录bug"
- "查询 MySQL 数据库中的用户表"

## 故障排除

### 工具未显示

1. 检查配置文件路径是否正确
2. 检查 JSON 格式是否正确
3. 重启 Cursor IDE

### 工具调用失败

1. 检查环境变量配置
2. 查看 Cursor IDE 日志
3. 手动测试 MCP Server

### 权限错误

1. 检查应用权限
2. 重新生成密钥
3. 更新配置文件
```

- [ ] **Step 8: 创建 ChatGPT 配置示例**

```markdown
# ChatGPT 配置示例

本指南介绍如何在 ChatGPT 中配置 CN MCP Servers。

## 配置方式

ChatGPT 通过 Actions 集成 MCP Servers。需要将 MCP Server 包装为 HTTP API。

## 创建 API 包装器

### 1. 创建 Express 服务器

```javascript
// packages/api-wrapper/src/server.ts
import express from 'express';
import { FeishuMCPServer } from '@cn-mcp-servers/feishu';

const app = express();
app.use(express.json());

const feishuServer = new FeishuMCPServer();

app.post('/api/feishu/:tool', async (req, res) => {
  try {
    const { tool } = req.params;
    const { arguments: args } = req.body;
    
    const result = await feishuServer.handleToolCall(`feishu_${tool}`, args);
    
    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

app.listen(3000, () => {
  console.log('API wrapper listening on port 3000');
});
```

### 2. 创建 OpenAPI 规范

```yaml
# packages/api-wrapper/openapi.yaml
openapi: 3.0.0
info:
  title: CN MCP Servers API
  version: 1.0.0
  description: CN MCP Servers 的 HTTP API 包装器
servers:
  - url: http://localhost:3000
paths:
  /api/feishu/message_send:
    post:
      summary: 发送飞书消息
      operationId: feishu_message_send
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                arguments:
                  type: object
                  properties:
                    receiveIdType:
                      type: string
                      enum: [open_id, user_id, union_id, email, chat_id]
                    receiveId:
                      type: string
                    msgType:
                      type: string
                      enum: [text, post, image, interactive, share_chat, share_user]
                    content:
                      type: string
                  required: [receiveIdType, receiveId, msgType, content]
      responses:
        '200':
          description: 成功
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                  data:
                    type: object
```

## ChatGPT 配置

### 1. 创建 GPT

1. 登录 ChatGPT
2. 进入 "Explore GPTs"
3. 点击 "Create a GPT"

### 2. 配置 Actions

1. 在 GPT 编辑页面，找到 "Actions" 部分
2. 点击 "Create new action"
3. 上传 OpenAPI 规范文件
4. 配置认证方式

### 3. 配置认证

选择认证方式：

- **API Key**: 在请求头中添加 API Key
- **OAuth**: 配置 OAuth 2.0 流程

### 4. 测试配置

在 GPT 对话中测试：

- "帮我发送一条飞书消息"
- "查看今天的日程"

## 使用示例

配置完成后，可以这样使用：

- "帮我发送一条飞书消息给张三，内容是：明天下午3点开会"
- "查看今天的钉钉日程"
- "创建一个 GitHub Issue"

## 限制

ChatGPT Actions 有一些限制：

1. **需要 HTTP API**: MCP Server 需要包装为 HTTP API
2. **需要公网访问**: API 需要可以公网访问
3. **认证复杂**: 需要配置认证方式

## 替代方案

如果不想使用 HTTP API 包装器，可以考虑：

1. **使用 Claude Desktop**: 原生支持 MCP 协议
2. **使用 Cursor IDE**: 原生支持 MCP 协议
3. **使用 VS Code**: 通过扩展支持 MCP 协议
```

- [ ] **Step 9: 创建 VS Code 配置示例**

```markdown
# VS Code 配置示例

本指南介绍如何在 VS Code 中配置 CN MCP Servers。

## 安装扩展

### 1. 安装 MCP 扩展

在 VS Code 扩展市场搜索并安装 MCP 扩展：

- **MCP Client**: 用于连接 MCP Server
- **MCP Tools**: 用于查看和调用 MCP 工具

### 2. 安装推荐扩展

```json
// .vscode/extensions.json
{
  "recommendations": [
    "modelcontextprotocol.mcp-client",
    "modelcontextprotocol.mcp-tools"
  ]
}
```

## 配置方式

### 方式一：项目配置

在项目根目录创建 `.vscode/mcp.json`：

```json
{
  "mcp": {
    "servers": {
      "feishu": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/feishu/dist/index.js"],
        "env": {
          "FEISHU_APP_ID": "your_app_id",
          "FEISHU_APP_SECRET": "your_app_secret"
        }
      }
    }
  }
}
```

### 方式二：用户配置

在 VS Code 用户设置中配置：

1. 打开设置 (Ctrl+,)
2. 搜索 "MCP"
3. 添加服务器配置

```json
{
  "mcp.servers": {
    "feishu": {
      "command": "node",
      "args": ["/path/to/cn-mcp-servers/packages/feishu/dist/index.js"],
      "env": {
        "FEISHU_APP_ID": "your_app_id",
        "FEISHU_APP_SECRET": "your_app_secret"
      }
    }
  }
}
```

## 配置示例

### 飞书 MCP Server

```json
{
  "mcp": {
    "servers": {
      "feishu": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/feishu/dist/index.js"],
        "env": {
          "FEISHU_APP_ID": "your_app_id",
          "FEISHU_APP_SECRET": "your_app_secret",
          "FEISHU_REDIRECT_URI": "http://localhost:3000/callback"
        }
      }
    }
  }
}
```

### 钉钉 MCP Server

```json
{
  "mcp": {
    "servers": {
      "dingtalk": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/dingtalk/dist/index.js"],
        "env": {
          "DINGTALK_APP_ID": "your_app_id",
          "DINGTALK_APP_SECRET": "your_app_secret",
          "DINGTALK_REDIRECT_URI": "http://localhost:3000/callback"
        }
      }
    }
  }
}
```

### 企业微信 MCP Server

```json
{
  "mcp": {
    "servers": {
      "wechat-work": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/wechat-work/dist/index.js"],
        "env": {
          "WECHAT_WORK_CORP_ID": "your_corp_id",
          "WECHAT_WORK_AGENT_ID": "your_agent_id",
          "WECHAT_WORK_SECRET": "your_secret",
          "WECHAT_WORK_REDIRECT_URI": "http://localhost:3000/callback"
        }
      }
    }
  }
}
```

### Notion MCP Server

```json
{
  "mcp": {
    "servers": {
      "notion": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/notion/dist/index.js"],
        "env": {
          "NOTION_API_KEY": "your_notion_api_key"
        }
      }
    }
  }
}
```

### GitHub MCP Server

```json
{
  "mcp": {
    "servers": {
      "github": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/github/dist/index.js"],
        "env": {
          "GITHUB_TOKEN": "your_github_token"
        }
      }
    }
  }
}
```

### GitLab MCP Server

```json
{
  "mcp": {
    "servers": {
      "gitlab": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/gitlab/dist/index.js"],
        "env": {
          "GITLAB_TOKEN": "your_gitlab_token"
        }
      }
    }
  }
}
```

### MySQL MCP Server

```json
{
  "mcp": {
    "servers": {
      "mysql": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/mysql/dist/index.js"],
        "env": {
          "MYSQL_HOST": "localhost",
          "MYSQL_PORT": "3306",
          "MYSQL_USER": "root",
          "MYSQL_PASSWORD": "your_password",
          "MYSQL_DATABASE": "your_database"
        }
      }
    }
  }
}
```

### PostgreSQL MCP Server

```json
{
  "mcp": {
    "servers": {
      "postgresql": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/postgresql/dist/index.js"],
        "env": {
          "POSTGRESQL_HOST": "localhost",
          "POSTGRESQL_PORT": "5432",
          "POSTGRESQL_USER": "postgres",
          "POSTGRESQL_PASSWORD": "your_password",
          "POSTGRESQL_DATABASE": "your_database"
        }
      }
    }
  }
}
```

### 多服务配置

同时配置多个服务：

```json
{
  "mcp": {
    "servers": {
      "feishu": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/feishu/dist/index.js"],
        "env": {
          "FEISHU_APP_ID": "your_app_id",
          "FEISHU_APP_SECRET": "your_app_secret"
        }
      },
      "dingtalk": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/dingtalk/dist/index.js"],
        "env": {
          "DINGTALK_APP_ID": "your_app_id",
          "DINGTALK_APP_SECRET": "your_app_secret"
        }
      },
      "github": {
        "command": "node",
        "args": ["/path/to/cn-mcp-servers/packages/github/dist/index.js"],
        "env": {
          "GITHUB_TOKEN": "your_github_token"
        }
      }
    }
  }
}
```

## 使用 Docker 配置

如果使用 Docker 部署，配置方式略有不同：

```json
{
  "mcp": {
    "servers": {
      "feishu": {
        "command": "docker",
        "args": [
          "exec",
          "cn-mcp-feishu",
          "node",
          "dist/index.js"
        ],
        "env": {
          "FEISHU_APP_ID": "your_app_id",
          "FEISHU_APP_SECRET": "your_app_secret"
        }
      }
    }
  }
}
```

## 使用方式

### 1. 打开 MCP 面板

1. 按 `Ctrl+Shift+P` 打开命令面板
2. 输入 "MCP"
3. 选择 "MCP: Show Panel"

### 2. 查看可用工具

在 MCP 面板中，可以看到所有配置的 MCP Server 和可用工具。

### 3. 调用工具

1. 在 MCP 面板中选择工具
2. 填写参数
3. 点击 "Execute"

### 4. 在对话中使用

在 VS Code 的 AI 对话中，可以直接描述需求：

- "帮我发送一条飞书消息给张三"
- "查看今天的钉钉日程"
- "创建一个 GitHub Issue"

## 验证配置

1. 重启 VS Code
2. 打开 MCP 面板
3. 检查服务器状态
4. 测试工具调用

## 故障排除

### 服务器未显示

1. 检查配置文件路径是否正确
2. 检查 JSON 格式是否正确
3. 重启 VS Code

### 工具调用失败

1. 检查环境变量配置
2. 查看 VS Code 输出日志
3. 手动测试 MCP Server

### 权限错误

1. 检查应用权限
2. 重新生成密钥
3. 更新配置文件

### 连接超时

1. 检查网络连接
2. 增加超时时间配置
3. 检查防火墙设置
```

- [ ] **Step 10: 提交代码**

```bash
git add docs/
git commit -m "docs: 创建完整的中文文档"
```

## 3. 总结

通过以上任务，我们完成了部署和文档的实施计划，包括：

1. **Docker Compose 配置**：创建了开发和生产环境的 Docker Compose 配置
2. **文档结构**：创建了完整的中文文档，包括快速开始、配置、部署、安全指南
3. **配置示例**：提供了 Claude Desktop、Cursor IDE、ChatGPT、VS Code 的配置示例
4. **故障排除**：创建了常见问题解答和故障排除指南

所有文档都使用中文编写，符合项目定位。

---

**文档版本**：1.0
**创建日期**：2026-05-20
**作者**：CN MCP Servers 项目组