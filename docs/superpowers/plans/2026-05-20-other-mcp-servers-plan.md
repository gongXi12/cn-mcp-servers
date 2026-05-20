# 其他 MCP Server 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现 Notion、GitHub、GitLab、MySQL、PostgreSQL 等 MCP Server，提供完整的中文生态 MCP Server 合集。

**Architecture:** 采用与飞书、钉钉、企业微信相同的模块化架构，确保一致的开发体验和代码质量。

**Tech Stack:** TypeScript, Node.js, MCP SDK, Axios, Zod, Docker

---

## 1. Notion MCP Server

### 1.1 功能特性
- **数据库管理**：创建、获取、更新、删除 Notion 数据库
- **页面管理**：创建、获取、更新、删除 Notion 页面
- **块管理**：创建、获取、更新、删除 Notion 块
- **搜索功能**：搜索 Notion 内容

### 1.2 项目结构
```
packages/notion/
├── src/
│   ├── index.ts
│   ├── server.ts
│   ├── tools/
│   │   ├── database.ts
│   │   ├── page.ts
│   │   ├── block.ts
│   │   └── search.ts
│   ├── api/
│   │   ├── client.ts
│   │   ├── database.ts
│   │   ├── page.ts
│   │   ├── block.ts
│   │   └── search.ts
│   ├── auth/
│   │   ├── oauth.ts
│   │   └── token.ts
│   ├── config/
│   │   ├── index.ts
│   │   └── schema.ts
│   ├── utils/
│   │   ├── logger.ts
│   │   ├── error.ts
│   │   └── cache.ts
│   └── types/
│       ├── index.ts
│       ├── database.ts
│       ├── page.ts
│       ├── block.ts
│       └── search.ts
├── tests/
├── Dockerfile
├── package.json
├── tsconfig.json
├── README.md
└── .env.example
```

### 1.3 实施步骤

- [ ] **Step 1: 创建项目结构**

```bash
mkdir -p packages/notion/src/{tools,api,auth,config,utils,types}
mkdir -p packages/notion/tests/{unit,integration,fixtures}
```

- [ ] **Step 2: 创建 package.json**

```json
{
  "name": "@cn-mcp-servers/notion",
  "version": "1.0.0",
  "description": "Notion MCP Server - 提供 Notion 数据库、页面、块管理功能",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "ts-node src/index.ts",
    "start": "node dist/index.js",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint src --ext .ts",
    "lint:fix": "eslint src --ext .ts --fix"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "@notionhq/client": "^2.2.0",
    "zod": "^3.22.0",
    "winston": "^3.11.0",
    "dotenv": "^16.3.0"
  },
  "devDependencies": {
    "@types/node": "^20.10.0",
    "typescript": "^5.3.0",
    "ts-node": "^10.9.0",
    "jest": "^29.7.0",
    "ts-jest": "^29.1.0",
    "@types/jest": "^29.5.0",
    "eslint": "^8.54.0",
    "@typescript-eslint/eslint-plugin": "^6.13.0",
    "@typescript-eslint/parser": "^6.13.0"
  },
  "engines": {
    "node": ">=18.0.0"
  },
  "license": "MIT"
}
```

- [ ] **Step 3: 创建配置验证 schema**

```typescript
// packages/notion/src/config/schema.ts
import { z } from 'zod';

export const NotionConfigSchema = z.object({
  // Notion 应用配置
  apiKey: z.string().min(1, 'Notion API Key 不能为空'),
  
  // API 配置
  apiBaseUrl: z.string().url('API 基础 URL 格式不正确').default('https://api.notion.com/v1'),
  apiTimeout: z.number().positive('API 超时时间必须为正数').default(30000),
  
  // 日志配置
  logLevel: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  logFile: z.string().optional(),
  
  // 缓存配置
  cacheEnabled: z.boolean().default(true),
  cacheTtl: z.number().positive('缓存 TTL 必须为正数').default(300000),
});

export type NotionConfig = z.infer<typeof NotionConfigSchema>;
```

- [ ] **Step 4: 创建 MCP Server 基础实现**

```typescript
// packages/notion/src/server.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { configManager } from './config';
import { DatabaseTools } from './tools/database';
import { PageTools } from './tools/page';
import { BlockTools } from './tools/block';
import { SearchTools } from './tools/search';

export class NotionMCPServer {
  private server: Server;
  private databaseTools: DatabaseTools;
  private pageTools: PageTools;
  private blockTools: BlockTools;
  private searchTools: SearchTools;

  constructor() {
    this.server = new Server(
      {
        name: 'notion-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.databaseTools = new DatabaseTools();
    this.pageTools = new PageTools();
    this.blockTools = new BlockTools();
    this.searchTools = new SearchTools();

    this.setupHandlers();
  }

  private setupHandlers(): void {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          ...this.databaseTools.getTools(),
          ...this.pageTools.getTools(),
          ...this.blockTools.getTools(),
          ...this.searchTools.getTools(),
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        let result: any;

        if (name.startsWith('notion_database_')) {
          result = await this.databaseTools.handleToolCall(name, args);
        } else if (name.startsWith('notion_page_')) {
          result = await this.pageTools.handleToolCall(name, args);
        } else if (name.startsWith('notion_block_')) {
          result = await this.blockTools.handleToolCall(name, args);
        } else if (name.startsWith('notion_search_')) {
          result = await this.searchTools.handleToolCall(name, args);
        } else {
          throw new Error(`未知的工具: ${name}`);
        }

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : '未知错误';
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ error: errorMessage }, null, 2),
            },
          ],
          isError: true,
        };
      }
    });
  }

  async start(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('Notion MCP Server 已启动');
  }
}
```

- [ ] **Step 5: 创建 Docker 配置**

```dockerfile
# packages/notion/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:18-alpine AS production

WORKDIR /app

RUN addgroup -g 1001 -S nodejs
RUN adduser -S notion -u 1001

COPY package*.json ./
RUN npm ci --only=production

COPY --from=builder /app/dist ./dist

RUN chown -R notion:nodejs /app
USER notion

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "process.exit(0)"

CMD ["node", "dist/index.js"]
```

- [ ] **Step 6: 创建环境变量示例**

```bash
# packages/notion/.env.example
# Notion 应用配置
NOTION_API_KEY=your_notion_api_key

# API 配置
NOTION_API_BASE_URL=https://api.notion.com/v1
NOTION_API_TIMEOUT=30000

# 日志配置
NOTION_LOG_LEVEL=info
NOTION_LOG_FILE=./logs/notion.log

# 缓存配置
NOTION_CACHE_ENABLED=true
NOTION_CACHE_TTL=300000
```

- [ ] **Step 7: 创建 README 文档**

```markdown
# Notion MCP Server

Notion MCP Server 是一个基于 MCP 协议的 Notion 集成服务，提供数据库管理、页面管理、块管理、搜索等功能。

## 功能特性

- **数据库管理**：创建、获取、更新、删除 Notion 数据库
- **页面管理**：创建、获取、更新、删除 Notion 页面
- **块管理**：创建、获取、更新、删除 Notion 块
- **搜索功能**：搜索 Notion 内容

## 快速开始

### 1. 环境准备

- Node.js 18.0 或更高版本
- Notion Integration Token

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 文件为 `.env`，并填入 Notion 配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入以下配置：

```env
NOTION_API_KEY=your_notion_api_key
```

### 4. 构建项目

```bash
npm run build
```

### 5. 启动服务

```bash
npm start
```

## Docker 部署

### 1. 构建镜像

```bash
docker build -t cn-mcp-servers/notion:latest .
```

### 2. 运行容器

```bash
docker run -d \
  --name notion-mcp-server \
  -e NOTION_API_KEY=your_notion_api_key \
  cn-mcp-servers/notion:latest
```

## 配置示例

### Claude Desktop 配置

```json
{
  "mcpServers": {
    "notion": {
      "command": "node",
      "args": ["/path/to/notion/dist/index.js"],
      "env": {
        "NOTION_API_KEY": "your_notion_api_key"
      }
    }
  }
}
```

### Cursor IDE 配置

```json
{
  "mcp": {
    "servers": {
      "notion": {
        "command": "node",
        "args": ["/path/to/notion/dist/index.js"],
        "env": {
          "NOTION_API_KEY": "your_notion_api_key"
        }
      }
    }
  }
}
```

## API 文档

### 数据库管理工具

#### notion_database_create

创建 Notion 数据库。

**参数：**
- `parent`: 父页面信息
- `title`: 数据库标题
- `properties`: 数据库属性定义

#### notion_database_get

获取 Notion 数据库详情。

**参数：**
- `database_id`: 数据库 ID

#### notion_database_update

更新 Notion 数据库。

**参数：**
- `database_id`: 数据库 ID
- `title`: 新的数据库标题（可选）
- `properties`: 新的属性定义（可选）

#### notion_database_delete

删除 Notion 数据库。

**参数：**
- `database_id`: 数据库 ID

### 页面管理工具

#### notion_page_create

创建 Notion 页面。

**参数：**
- `parent`: 父页面或数据库信息
- `properties`: 页面属性
- `children`: 页面内容块（可选）

#### notion_page_get

获取 Notion 页面详情。

**参数：**
- `page_id`: 页面 ID

#### notion_page_update

更新 Notion 页面。

**参数：**
- `page_id`: 页面 ID
- `properties`: 新的页面属性（可选）

#### notion_page_delete

删除 Notion 页面。

**参数：**
- `page_id`: 页面 ID

### 块管理工具

#### notion_block_create

创建 Notion 块。

**参数：**
- `block_type`: 块类型
- `content`: 块内容
- `parent_id`: 父块 ID（可选）

#### notion_block_get

获取 Notion 块详情。

**参数：**
- `block_id`: 块 ID

#### notion_block_update

更新 Notion 块。

**参数：**
- `block_id`: 块 ID
- `content`: 新的块内容

#### notion_block_delete

删除 Notion 块。

**参数：**
- `block_id`: 块 ID

### 搜索工具

#### notion_search

搜索 Notion 内容。

**参数：**
- `query`: 搜索查询
- `filter`: 过滤条件（可选）
- `sort`: 排序条件（可选）

## 安全说明

- 本服务不保存用户密钥，所有敏感信息通过环境变量配置
- 支持 API Key 认证
- 所有 API 调用都经过认证和授权验证

## 故障排除

### 1. 认证失败

检查环境变量配置是否正确，确保 `NOTION_API_KEY` 正确。

### 2. 权限不足

确保 Notion Integration 已连接到目标页面或数据库。

### 3. 网络连接问题

检查网络连接是否正常，确保可以访问 Notion API。

## 许可证

MIT License
```

- [ ] **Step 8: 提交代码**

```bash
git add packages/notion/
git commit -m "feat(notion): 初始化 Notion MCP Server 项目结构"
```

## 2. GitHub MCP Server

### 2.1 功能特性
- **仓库管理**：创建、获取、更新、删除 GitHub 仓库
- **Issue 管理**：创建、获取、更新、关闭 GitHub Issue
- **PR 管理**：创建、获取、更新、合并 GitHub Pull Request
- **代码管理**：获取、更新文件内容

### 2.2 项目结构
```
packages/github/
├── src/
│   ├── index.ts
│   ├── server.ts
│   ├── tools/
│   │   ├── repository.ts
│   │   ├── issue.ts
│   │   ├── pull-request.ts
│   │   └── content.ts
│   ├── api/
│   │   ├── client.ts
│   │   ├── repository.ts
│   │   ├── issue.ts
│   │   ├── pull-request.ts
│   │   └── content.ts
│   ├── auth/
│   │   ├── oauth.ts
│   │   └── token.ts
│   ├── config/
│   │   ├── index.ts
│   │   └── schema.ts
│   ├── utils/
│   │   ├── logger.ts
│   │   ├── error.ts
│   │   └── cache.ts
│   └── types/
│       ├── index.ts
│       ├── repository.ts
│       ├── issue.ts
│       ├── pull-request.ts
│       └── content.ts
├── tests/
├── Dockerfile
├── package.json
├── tsconfig.json
├── README.md
└── .env.example
```

### 2.3 实施步骤

- [ ] **Step 1: 创建项目结构**

```bash
mkdir -p packages/github/src/{tools,api,auth,config,utils,types}
mkdir -p packages/github/tests/{unit,integration,fixtures}
```

- [ ] **Step 2: 创建 package.json**

```json
{
  "name": "@cn-mcp-servers/github",
  "version": "1.0.0",
  "description": "GitHub MCP Server - 提供 GitHub 仓库、Issue、PR 管理功能",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "ts-node src/index.ts",
    "start": "node dist/index.js",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint src --ext .ts",
    "lint:fix": "eslint src --ext .ts --fix"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "@octokit/rest": "^20.0.0",
    "zod": "^3.22.0",
    "winston": "^3.11.0",
    "dotenv": "^16.3.0"
  },
  "devDependencies": {
    "@types/node": "^20.10.0",
    "typescript": "^5.3.0",
    "ts-node": "^10.9.0",
    "jest": "^29.7.0",
    "ts-jest": "^29.1.0",
    "@types/jest": "^29.5.0",
    "eslint": "^8.54.0",
    "@typescript-eslint/eslint-plugin": "^6.13.0",
    "@typescript-eslint/parser": "^6.13.0"
  },
  "engines": {
    "node": ">=18.0.0"
  },
  "license": "MIT"
}
```

- [ ] **Step 3: 创建配置验证 schema**

```typescript
// packages/github/src/config/schema.ts
import { z } from 'zod';

export const GitHubConfigSchema = z.object({
  // GitHub 应用配置
  token: z.string().min(1, 'GitHub Token 不能为空'),
  
  // API 配置
  apiBaseUrl: z.string().url('API 基础 URL 格式不正确').default('https://api.github.com'),
  apiTimeout: z.number().positive('API 超时时间必须为正数').default(30000),
  
  // 日志配置
  logLevel: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  logFile: z.string().optional(),
  
  // 缓存配置
  cacheEnabled: z.boolean().default(true),
  cacheTtl: z.number().positive('缓存 TTL 必须为正数').default(300000),
});

export type GitHubConfig = z.infer<typeof GitHubConfigSchema>;
```

- [ ] **Step 4: 创建 MCP Server 基础实现**

```typescript
// packages/github/src/server.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { configManager } from './config';
import { RepositoryTools } from './tools/repository';
import { IssueTools } from './tools/issue';
import { PullRequestTools } from './tools/pull-request';
import { ContentTools } from './tools/content';

export class GitHubMCPServer {
  private server: Server;
  private repositoryTools: RepositoryTools;
  private issueTools: IssueTools;
  private pullRequestTools: PullRequestTools;
  private contentTools: ContentTools;

  constructor() {
    this.server = new Server(
      {
        name: 'github-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.repositoryTools = new RepositoryTools();
    this.issueTools = new IssueTools();
    this.pullRequestTools = new PullRequestTools();
    this.contentTools = new ContentTools();

    this.setupHandlers();
  }

  private setupHandlers(): void {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          ...this.repositoryTools.getTools(),
          ...this.issueTools.getTools(),
          ...this.pullRequestTools.getTools(),
          ...this.contentTools.getTools(),
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        let result: any;

        if (name.startsWith('github_repository_')) {
          result = await this.repositoryTools.handleToolCall(name, args);
        } else if (name.startsWith('github_issue_')) {
          result = await this.issueTools.handleToolCall(name, args);
        } else if (name.startsWith('github_pull_request_')) {
          result = await this.pullRequestTools.handleToolCall(name, args);
        } else if (name.startsWith('github_content_')) {
          result = await this.contentTools.handleToolCall(name, args);
        } else {
          throw new Error(`未知的工具: ${name}`);
        }

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : '未知错误';
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ error: errorMessage }, null, 2),
            },
          ],
          isError: true,
        };
      }
    });
  }

  async start(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('GitHub MCP Server 已启动');
  }
}
```

- [ ] **Step 5: 创建 Docker 配置**

```dockerfile
# packages/github/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:18-alpine AS production

WORKDIR /app

RUN addgroup -g 1001 -S nodejs
RUN adduser -S github -u 1001

COPY package*.json ./
RUN npm ci --only=production

COPY --from=builder /app/dist ./dist

RUN chown -R github:nodejs /app
USER github

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "process.exit(0)"

CMD ["node", "dist/index.js"]
```

- [ ] **Step 6: 创建环境变量示例**

```bash
# packages/github/.env.example
# GitHub 应用配置
GITHUB_TOKEN=your_github_token

# API 配置
GITHUB_API_BASE_URL=https://api.github.com
GITHUB_API_TIMEOUT=30000

# 日志配置
GITHUB_LOG_LEVEL=info
GITHUB_LOG_FILE=./logs/github.log

# 缓存配置
GITHUB_CACHE_ENABLED=true
GITHUB_CACHE_TTL=300000
```

- [ ] **Step 7: 创建 README 文档**

```markdown
# GitHub MCP Server

GitHub MCP Server 是一个基于 MCP 协议的 GitHub 集成服务，提供仓库管理、Issue 管理、PR 管理、代码管理等功能。

## 功能特性

- **仓库管理**：创建、获取、更新、删除 GitHub 仓库
- **Issue 管理**：创建、获取、更新、关闭 GitHub Issue
- **PR 管理**：创建、获取、更新、合并 GitHub Pull Request
- **代码管理**：获取、更新文件内容

## 快速开始

### 1. 环境准备

- Node.js 18.0 或更高版本
- GitHub Personal Access Token

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 文件为 `.env`，并填入 GitHub 配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入以下配置：

```env
GITHUB_TOKEN=your_github_token
```

### 4. 构建项目

```bash
npm run build
```

### 5. 启动服务

```bash
npm start
```

## Docker 部署

### 1. 构建镜像

```bash
docker build -t cn-mcp-servers/github:latest .
```

### 2. 运行容器

```bash
docker run -d \
  --name github-mcp-server \
  -e GITHUB_TOKEN=your_github_token \
  cn-mcp-servers/github:latest
```

## 配置示例

### Claude Desktop 配置

```json
{
  "mcpServers": {
    "github": {
      "command": "node",
      "args": ["/path/to/github/dist/index.js"],
      "env": {
        "GITHUB_TOKEN": "your_github_token"
      }
    }
  }
}
```

### Cursor IDE 配置

```json
{
  "mcp": {
    "servers": {
      "github": {
        "command": "node",
        "args": ["/path/to/github/dist/index.js"],
        "env": {
          "GITHUB_TOKEN": "your_github_token"
        }
      }
    }
  }
}
```

## API 文档

### 仓库管理工具

#### github_repository_create

创建 GitHub 仓库。

**参数：**
- `name`: 仓库名称
- `description`: 仓库描述（可选）
- `private`: 是否私有（可选）
- `auto_init`: 是否自动初始化（可选）

#### github_repository_get

获取 GitHub 仓库详情。

**参数：**
- `owner`: 仓库所有者
- `repo`: 仓库名称

#### github_repository_update

更新 GitHub 仓库。

**参数：**
- `owner`: 仓库所有者
- `repo`: 仓库名称
- `name`: 新的仓库名称（可选）
- `description`: 新的仓库描述（可选）
- `private`: 是否私有（可选）

#### github_repository_delete

删除 GitHub 仓库。

**参数：**
- `owner`: 仓库所有者
- `repo`: 仓库名称

### Issue 管理工具

#### github_issue_create

创建 GitHub Issue。

**参数：**
- `owner`: 仓库所有者
- `repo`: 仓库名称
- `title`: Issue 标题
- `body`: Issue 内容（可选）
- `labels`: 标签列表（可选）
- `assignees`: 指派用户列表（可选）

#### github_issue_get

获取 GitHub Issue 详情。

**参数：**
- `owner`: 仓库所有者
- `repo`: 仓库名称
- `issue_number`: Issue 编号

#### github_issue_update

更新 GitHub Issue。

**参数：**
- `owner`: 仓库所有者
- `repo`: 仓库名称
- `issue_number`: Issue 编号
- `title`: 新的 Issue 标题（可选）
- `body`: 新的 Issue 内容（可选）
- `labels`: 新的标签列表（可选）
- `assignees`: 新的指派用户列表（可选）

#### github_issue_close

关闭 GitHub Issue。

**参数：**
- `owner`: 仓库所有者
- `repo`: 仓库名称
- `issue_number`: Issue 编号

### PR 管理工具

#### github_pull_request_create

创建 GitHub Pull Request。

**参数：**
- `owner`: 仓库所有者
- `repo`: 仓库名称
- `title`: PR 标题
- `head`: 源分支
- `base`: 目标分支
- `body`: PR 内容（可选）

#### github_pull_request_get

获取 GitHub Pull Request 详情。

**参数：**
- `owner`: 仓库所有者
- `repo`: 仓库名称
- `pull_number`: PR 编号

#### github_pull_request_update

更新 GitHub Pull Request。

**参数：**
- `owner`: 仓库所有者
- `repo`: 仓库名称
- `pull_number`: PR 编号
- `title`: 新的 PR 标题（可选）
- `body`: 新的 PR 内容（可选）

#### github_pull_request_merge

合并 GitHub Pull Request。

**参数：**
- `owner`: 仓库所有者
- `repo`: 仓库名称
- `pull_number`: PR 编号
- `merge_method`: 合并方法（merge | squash | rebase）

### 代码管理工具

#### github_content_get

获取 GitHub 文件内容。

**参数：**
- `owner`: 仓库所有者
- `repo`: 仓库名称
- `path`: 文件路径
- `ref`: 分支或提交（可选）

#### github_content_update

更新 GitHub 文件内容。

**参数：**
- `owner`: 仓库所有者
- `repo`: 仓库名称
- `path`: 文件路径
- `content`: 新的文件内容
- `message`: 提交信息
- `sha`: 文件 SHA
- `branch`: 分支（可选）

## 安全说明

- 本服务不保存用户密钥，所有敏感信息通过环境变量配置
- 支持 GitHub Personal Access Token 认证
- 所有 API 调用都经过认证和授权验证

## 故障排除

### 1. 认证失败

检查环境变量配置是否正确，确保 `GITHUB_TOKEN` 正确。

### 2. 权限不足

确保 GitHub Token 具有所需的权限范围。

### 3. 网络连接问题

检查网络连接是否正常，确保可以访问 GitHub API。

## 许可证

MIT License
```

- [ ] **Step 8: 提交代码**

```bash
git add packages/github/
git commit -m "feat(github): 初始化 GitHub MCP Server 项目结构"
```

## 3. GitLab MCP Server

### 3.1 功能特性
- **项目管理**：创建、获取、更新、删除 GitLab 项目
- **Issue 管理**：创建、获取、更新、关闭 GitLab Issue
- **MR 管理**：创建、获取、更新、合并 GitLab Merge Request
- **代码管理**：获取、更新文件内容

### 3.2 项目结构
```
packages/gitlab/
├── src/
│   ├── index.ts
│   ├── server.ts
│   ├── tools/
│   │   ├── project.ts
│   │   ├── issue.ts
│   │   ├── merge-request.ts
│   │   └── content.ts
│   ├── api/
│   │   ├── client.ts
│   │   ├── project.ts
│   │   ├── issue.ts
│   │   ├── merge-request.ts
│   │   └── content.ts
│   ├── auth/
│   │   ├── oauth.ts
│   │   └── token.ts
│   ├── config/
│   │   ├── index.ts
│   │   └── schema.ts
│   ├── utils/
│   │   ├── logger.ts
│   │   ├── error.ts
│   │   └── cache.ts
│   └── types/
│       ├── index.ts
│       ├── project.ts
│       ├── issue.ts
│       ├── merge-request.ts
│       └── content.ts
├── tests/
├── Dockerfile
├── package.json
├── tsconfig.json
├── README.md
└── .env.example
```

### 3.3 实施步骤

- [ ] **Step 1: 创建项目结构**

```bash
mkdir -p packages/gitlab/src/{tools,api,auth,config,utils,types}
mkdir -p packages/gitlab/tests/{unit,integration,fixtures}
```

- [ ] **Step 2: 创建 package.json**

```json
{
  "name": "@cn-mcp-servers/gitlab",
  "version": "1.0.0",
  "description": "GitLab MCP Server - 提供 GitLab 项目、Issue、MR 管理功能",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "ts-node src/index.ts",
    "start": "node dist/index.js",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint src --ext .ts",
    "lint:fix": "eslint src --ext .ts --fix"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "@gitbeaker/rest": "^39.0.0",
    "zod": "^3.22.0",
    "winston": "^3.11.0",
    "dotenv": "^16.3.0"
  },
  "devDependencies": {
    "@types/node": "^20.10.0",
    "typescript": "^5.3.0",
    "ts-node": "^10.9.0",
    "jest": "^29.7.0",
    "ts-jest": "^29.1.0",
    "@types/jest": "^29.5.0",
    "eslint": "^8.54.0",
    "@typescript-eslint/eslint-plugin": "^6.13.0",
    "@typescript-eslint/parser": "^6.13.0"
  },
  "engines": {
    "node": ">=18.0.0"
  },
  "license": "MIT"
}
```

- [ ] **Step 3: 创建配置验证 schema**

```typescript
// packages/gitlab/src/config/schema.ts
import { z } from 'zod';

export const GitLabConfigSchema = z.object({
  // GitLab 应用配置
  token: z.string().min(1, 'GitLab Token 不能为空'),
  
  // API 配置
  apiBaseUrl: z.string().url('API 基础 URL 格式不正确').default('https://gitlab.com/api/v4'),
  apiTimeout: z.number().positive('API 超时时间必须为正数').default(30000),
  
  // 日志配置
  logLevel: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  logFile: z.string().optional(),
  
  // 缓存配置
  cacheEnabled: z.boolean().default(true),
  cacheTtl: z.number().positive('缓存 TTL 必须为正数').default(300000),
});

export type GitLabConfig = z.infer<typeof GitLabConfigSchema>;
```

- [ ] **Step 4: 创建 MCP Server 基础实现**

```typescript
// packages/gitlab/src/server.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { configManager } from './config';
import { ProjectTools } from './tools/project';
import { IssueTools } from './tools/issue';
import { MergeRequestTools } from './tools/merge-request';
import { ContentTools } from './tools/content';

export class GitLabMCPServer {
  private server: Server;
  private projectTools: ProjectTools;
  private issueTools: IssueTools;
  private mergeRequestTools: MergeRequestTools;
  private contentTools: ContentTools;

  constructor() {
    this.server = new Server(
      {
        name: 'gitlab-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.projectTools = new ProjectTools();
    this.issueTools = new IssueTools();
    this.mergeRequestTools = new MergeRequestTools();
    this.contentTools = new ContentTools();

    this.setupHandlers();
  }

  private setupHandlers(): void {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          ...this.projectTools.getTools(),
          ...this.issueTools.getTools(),
          ...this.mergeRequestTools.getTools(),
          ...this.contentTools.getTools(),
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        let result: any;

        if (name.startsWith('gitlab_project_')) {
          result = await this.projectTools.handleToolCall(name, args);
        } else if (name.startsWith('gitlab_issue_')) {
          result = await this.issueTools.handleToolCall(name, args);
        } else if (name.startsWith('gitlab_merge_request_')) {
          result = await this.mergeRequestTools.handleToolCall(name, args);
        } else if (name.startsWith('gitlab_content_')) {
          result = await this.contentTools.handleToolCall(name, args);
        } else {
          throw new Error(`未知的工具: ${name}`);
        }

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : '未知错误';
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ error: errorMessage }, null, 2),
            },
          ],
          isError: true,
        };
      }
    });
  }

  async start(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('GitLab MCP Server 已启动');
  }
}
```

- [ ] **Step 5: 创建 Docker 配置**

```dockerfile
# packages/gitlab/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:18-alpine AS production

WORKDIR /app

RUN addgroup -g 1001 -S nodejs
RUN adduser -S gitlab -u 1001

COPY package*.json ./
RUN npm ci --only=production

COPY --from=builder /app/dist ./dist

RUN chown -R gitlab:nodejs /app
USER gitlab

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "process.exit(0)"

CMD ["node", "dist/index.js"]
```

- [ ] **Step 6: 创建环境变量示例**

```bash
# packages/gitlab/.env.example
# GitLab 应用配置
GITLAB_TOKEN=your_gitlab_token

# API 配置
GITLAB_API_BASE_URL=https://gitlab.com/api/v4
GITLAB_API_TIMEOUT=30000

# 日志配置
GITLAB_LOG_LEVEL=info
GITLAB_LOG_FILE=./logs/gitlab.log

# 缓存配置
GITLAB_CACHE_ENABLED=true
GITLAB_CACHE_TTL=300000
```

- [ ] **Step 7: 创建 README 文档**

```markdown
# GitLab MCP Server

GitLab MCP Server 是一个基于 MCP 协议的 GitLab 集成服务，提供项目管理、Issue 管理、MR 管理、代码管理等功能。

## 功能特性

- **项目管理**：创建、获取、更新、删除 GitLab 项目
- **Issue 管理**：创建、获取、更新、关闭 GitLab Issue
- **MR 管理**：创建、获取、更新、合并 GitLab Merge Request
- **代码管理**：获取、更新文件内容

## 快速开始

### 1. 环境准备

- Node.js 18.0 或更高版本
- GitLab Personal Access Token

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 文件为 `.env`，并填入 GitLab 配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入以下配置：

```env
GITLAB_TOKEN=your_gitlab_token
```

### 4. 构建项目

```bash
npm run build
```

### 5. 启动服务

```bash
npm start
```

## Docker 部署

### 1. 构建镜像

```bash
docker build -t cn-mcp-servers/gitlab:latest .
```

### 2. 运行容器

```bash
docker run -d \
  --name gitlab-mcp-server \
  -e GITLAB_TOKEN=your_gitlab_token \
  cn-mcp-servers/gitlab:latest
```

## 配置示例

### Claude Desktop 配置

```json
{
  "mcpServers": {
    "gitlab": {
      "command": "node",
      "args": ["/path/to/gitlab/dist/index.js"],
      "env": {
        "GITLAB_TOKEN": "your_gitlab_token"
      }
    }
  }
}
```

### Cursor IDE 配置

```json
{
  "mcp": {
    "servers": {
      "gitlab": {
        "command": "node",
        "args": ["/path/to/gitlab/dist/index.js"],
        "env": {
          "GITLAB_TOKEN": "your_gitlab_token"
        }
      }
    }
  }
}
```

## API 文档

### 项目管理工具

#### gitlab_project_create

创建 GitLab 项目。

**参数：**
- `name`: 项目名称
- `description`: 项目描述（可选）
- `visibility`: 可见性（private | internal | public）

#### gitlab_project_get

获取 GitLab 项目详情。

**参数：**
- `project_id`: 项目 ID

#### gitlab_project_update

更新 GitLab 项目。

**参数：**
- `project_id`: 项目 ID
- `name`: 新的项目名称（可选）
- `description`: 新的项目描述（可选）
- `visibility`: 新的可见性（可选）

#### gitlab_project_delete

删除 GitLab 项目。

**参数：**
- `project_id`: 项目 ID

### Issue 管理工具

#### gitlab_issue_create

创建 GitLab Issue。

**参数：**
- `project_id`: 项目 ID
- `title`: Issue 标题
- `description`: Issue 描述（可选）
- `labels`: 标签列表（可选）
- `assignee_ids`: 指派用户 ID 列表（可选）

#### gitlab_issue_get

获取 GitLab Issue 详情。

**参数：**
- `project_id`: 项目 ID
- `issue_iid`: Issue IID

#### gitlab_issue_update

更新 GitLab Issue。

**参数：**
- `project_id`: 项目 ID
- `issue_iid`: Issue IID
- `title`: 新的 Issue 标题（可选）
- `description`: 新的 Issue 描述（可选）
- `labels`: 新的标签列表（可选）
- `assignee_ids`: 新的指派用户 ID 列表（可选）

#### gitlab_issue_close

关闭 GitLab Issue。

**参数：**
- `project_id`: 项目 ID
- `issue_iid`: Issue IID

### MR 管理工具

#### gitlab_merge_request_create

创建 GitLab Merge Request。

**参数：**
- `project_id`: 项目 ID
- `source_branch`: 源分支
- `target_branch`: 目标分支
- `title`: MR 标题
- `description`: MR 描述（可选）

#### gitlab_merge_request_get

获取 GitLab Merge Request 详情。

**参数：**
- `project_id`: 项目 ID
- `merge_request_iid`: MR IID

#### gitlab_merge_request_update

更新 GitLab Merge Request。

**参数：**
- `project_id`: 项目 ID
- `merge_request_iid`: MR IID
- `title`: 新的 MR 标题（可选）
- `description`: 新的 MR 描述（可选）

#### gitlab_merge_request_merge

合并 GitLab Merge Request。

**参数：**
- `project_id`: 项目 ID
- `merge_request_iid`: MR IID

### 代码管理工具

#### gitlab_content_get

获取 GitLab 文件内容。

**参数：**
- `project_id`: 项目 ID
- `file_path`: 文件路径
- `ref`: 分支或提交（可选）

#### gitlab_content_update

更新 GitLab 文件内容。

**参数：**
- `project_id`: 项目 ID
- `file_path`: 文件路径
- `content`: 新的文件内容
- `commit_message`: 提交信息
- `branch`: 分支（可选）

## 安全说明

- 本服务不保存用户密钥，所有敏感信息通过环境变量配置
- 支持 GitLab Personal Access Token 认证
- 所有 API 调用都经过认证和授权验证

## 故障排除

### 1. 认证失败

检查环境变量配置是否正确，确保 `GITLAB_TOKEN` 正确。

### 2. 权限不足

确保 GitLab Token 具有所需的权限范围。

### 3. 网络连接问题

检查网络连接是否正常，确保可以访问 GitLab API。

## 许可证

MIT License
```

- [ ] **Step 8: 提交代码**

```bash
git add packages/gitlab/
git commit -m "feat(gitlab): 初始化 GitLab MCP Server 项目结构"
```

## 4. MySQL MCP Server

### 4.1 功能特性
- **数据库查询**：执行 SQL 查询
- **表结构管理**：获取、创建、更新、删除表结构
- **数据操作**：插入、更新、删除数据
- **数据库管理**：获取数据库信息

### 4.2 项目结构
```
packages/mysql/
├── src/
│   ├── index.ts
│   ├── server.ts
│   ├── tools/
│   │   ├── query.ts
│   │   ├── table.ts
│   │   ├── data.ts
│   │   └── database.ts
│   ├── api/
│   │   ├── client.ts
│   │   ├── query.ts
│   │   ├── table.ts
│   │   ├── data.ts
│   │   └── database.ts
│   ├── config/
│   │   ├── index.ts
│   │   └── schema.ts
│   ├── utils/
│   │   ├── logger.ts
│   │   ├── error.ts
│   │   └── cache.ts
│   └── types/
│       ├── index.ts
│       ├── query.ts
│       ├── table.ts
│       ├── data.ts
│       └── database.ts
├── tests/
├── Dockerfile
├── package.json
├── tsconfig.json
├── README.md
└── .env.example
```

### 4.3 实施步骤

- [ ] **Step 1: 创建项目结构**

```bash
mkdir -p packages/mysql/src/{tools,api,config,utils,types}
mkdir -p packages/mysql/tests/{unit,integration,fixtures}
```

- [ ] **Step 2: 创建 package.json**

```json
{
  "name": "@cn-mcp-servers/mysql",
  "version": "1.0.0",
  "description": "MySQL MCP Server - 提供 MySQL 数据库查询和管理功能",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "ts-node src/index.ts",
    "start": "node dist/index.js",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint src --ext .ts",
    "lint:fix": "eslint src --ext .ts --fix"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "mysql2": "^3.6.0",
    "zod": "^3.22.0",
    "winston": "^3.11.0",
    "dotenv": "^16.3.0"
  },
  "devDependencies": {
    "@types/node": "^20.10.0",
    "typescript": "^5.3.0",
    "ts-node": "^10.9.0",
    "jest": "^29.7.0",
    "ts-jest": "^29.1.0",
    "@types/jest": "^29.5.0",
    "eslint": "^8.54.0",
    "@typescript-eslint/eslint-plugin": "^6.13.0",
    "@typescript-eslint/parser": "^6.13.0"
  },
  "engines": {
    "node": ">=18.0.0"
  },
  "license": "MIT"
}
```

- [ ] **Step 3: 创建配置验证 schema**

```typescript
// packages/mysql/src/config/schema.ts
import { z } from 'zod';

export const MySQLConfigSchema = z.object({
  // MySQL 连接配置
  host: z.string().min(1, 'MySQL 主机不能为空'),
  port: z.number().int().positive().default(3306),
  user: z.string().min(1, 'MySQL 用户名不能为空'),
  password: z.string().min(1, 'MySQL 密码不能为空'),
  database: z.string().min(1, 'MySQL 数据库名不能为空'),
  
  // 连接池配置
  connectionLimit: z.number().int().positive().default(10),
  acquireTimeout: z.number().int().positive().default(60000),
  timeout: z.number().int().positive().default(60000),
  
  // 日志配置
  logLevel: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  logFile: z.string().optional(),
  
  // 缓存配置
  cacheEnabled: z.boolean().default(true),
  cacheTtl: z.number().positive('缓存 TTL 必须为正数').default(300000),
});

export type MySQLConfig = z.infer<typeof MySQLConfigSchema>;
```

- [ ] **Step 4: 创建 MCP Server 基础实现**

```typescript
// packages/mysql/src/server.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { configManager } from './config';
import { QueryTools } from './tools/query';
import { TableTools } from './tools/table';
import { DataTools } from './tools/data';
import { DatabaseTools } from './tools/database';

export class MySQLMCPServer {
  private server: Server;
  private queryTools: QueryTools;
  private tableTools: TableTools;
  private dataTools: DataTools;
  private databaseTools: DatabaseTools;

  constructor() {
    this.server = new Server(
      {
        name: 'mysql-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.queryTools = new QueryTools();
    this.tableTools = new TableTools();
    this.dataTools = new DataTools();
    this.databaseTools = new DatabaseTools();

    this.setupHandlers();
  }

  private setupHandlers(): void {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          ...this.queryTools.getTools(),
          ...this.tableTools.getTools(),
          ...this.dataTools.getTools(),
          ...this.databaseTools.getTools(),
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        let result: any;

        if (name.startsWith('mysql_query_')) {
          result = await this.queryTools.handleToolCall(name, args);
        } else if (name.startsWith('mysql_table_')) {
          result = await this.tableTools.handleToolCall(name, args);
        } else if (name.startsWith('mysql_data_')) {
          result = await this.dataTools.handleToolCall(name, args);
        } else if (name.startsWith('mysql_database_')) {
          result = await this.databaseTools.handleToolCall(name, args);
        } else {
          throw new Error(`未知的工具: ${name}`);
        }

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : '未知错误';
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ error: errorMessage }, null, 2),
            },
          ],
          isError: true,
        };
      }
    });
  }

  async start(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('MySQL MCP Server 已启动');
  }
}
```

- [ ] **Step 5: 创建 Docker 配置**

```dockerfile
# packages/mysql/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:18-alpine AS production

WORKDIR /app

RUN addgroup -g 1001 -S nodejs
RUN adduser -S mysql -u 1001

COPY package*.json ./
RUN npm ci --only=production

COPY --from=builder /app/dist ./dist

RUN chown -R mysql:nodejs /app
USER mysql

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "process.exit(0)"

CMD ["node", "dist/index.js"]
```

- [ ] **Step 6: 创建环境变量示例**

```bash
# packages/mysql/.env.example
# MySQL 连接配置
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=your_database

# 连接池配置
MYSQL_CONNECTION_LIMIT=10
MYSQL_ACQUIRE_TIMEOUT=60000
MYSQL_TIMEOUT=60000

# 日志配置
MYSQL_LOG_LEVEL=info
MYSQL_LOG_FILE=./logs/mysql.log

# 缓存配置
MYSQL_CACHE_ENABLED=true
MYSQL_CACHE_TTL=300000
```

- [ ] **Step 7: 创建 README 文档**

```markdown
# MySQL MCP Server

MySQL MCP Server 是一个基于 MCP 协议的 MySQL 数据库集成服务，提供数据库查询、表结构管理、数据操作等功能。

## 功能特性

- **数据库查询**：执行 SQL 查询
- **表结构管理**：获取、创建、更新、删除表结构
- **数据操作**：插入、更新、删除数据
- **数据库管理**：获取数据库信息

## 快速开始

### 1. 环境准备

- Node.js 18.0 或更高版本
- MySQL 数据库

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 文件为 `.env`，并填入 MySQL 配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入以下配置：

```env
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=your_database
```

### 4. 构建项目

```bash
npm run build
```

### 5. 启动服务

```bash
npm start
```

## Docker 部署

### 1. 构建镜像

```bash
docker build -t cn-mcp-servers/mysql:latest .
```

### 2. 运行容器

```bash
docker run -d \
  --name mysql-mcp-server \
  -e MYSQL_HOST=localhost \
  -e MYSQL_PORT=3306 \
  -e MYSQL_USER=root \
  -e MYSQL_PASSWORD=your_password \
  -e MYSQL_DATABASE=your_database \
  cn-mcp-servers/mysql:latest
```

## 配置示例

### Claude Desktop 配置

```json
{
  "mcpServers": {
    "mysql": {
      "command": "node",
      "args": ["/path/to/mysql/dist/index.js"],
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

### Cursor IDE 配置

```json
{
  "mcp": {
    "servers": {
      "mysql": {
        "command": "node",
        "args": ["/path/to/mysql/dist/index.js"],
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

## API 文档

### 数据库查询工具

#### mysql_query_execute

执行 SQL 查询。

**参数：**
- `sql`: SQL 查询语句
- `params`: 查询参数（可选）

#### mysql_query_select

执行 SELECT 查询。

**参数：**
- `table`: 表名
- `columns`: 列名列表（可选）
- `where`: WHERE 条件（可选）
- `order`: ORDER BY 条件（可选）
- `limit`: LIMIT 数量（可选）
- `offset`: OFFSET 偏移（可选）

### 表结构管理工具

#### mysql_table_list

获取数据库中的表列表。

**参数：**
- 无

#### mysql_table_describe

获取表结构描述。

**参数：**
- `table`: 表名

#### mysql_table_create

创建表。

**参数：**
- `table`: 表名
- `columns`: 列定义列表
- `options`: 表选项（可选）

#### mysql_table_drop

删除表。

**参数：**
- `table`: 表名

### 数据操作工具

#### mysql_data_insert

插入数据。

**参数：**
- `table`: 表名
- `data`: 要插入的数据

#### mysql_data_update

更新数据。

**参数：**
- `table`: 表名
- `data`: 要更新的数据
- `where`: WHERE 条件

#### mysql_data_delete

删除数据。

**参数：**
- `table`: 表名
- `where`: WHERE 条件

### 数据库管理工具

#### mysql_database_info

获取数据库信息。

**参数：**
- 无

#### mysql_database_tables

获取数据库中的表列表。

**参数：**
- 无

## 安全说明

- 本服务不保存用户密钥，所有敏感信息通过环境变量配置
- 支持 MySQL 用户名密码认证
- 所有 SQL 查询都经过参数化处理，防止 SQL 注入

## 故障排除

### 1. 连接失败

检查环境变量配置是否正确，确保 MySQL 服务正在运行。

### 2. 认证失败

检查用户名和密码是否正确。

### 3. 权限不足

确保 MySQL 用户具有所需的权限。

## 许可证

MIT License
```

- [ ] **Step 8: 提交代码**

```bash
git add packages/mysql/
git commit -m "feat(mysql): 初始化 MySQL MCP Server 项目结构"
```

## 5. PostgreSQL MCP Server

### 5.1 功能特性
- **数据库查询**：执行 SQL 查询
- **表结构管理**：获取、创建、更新、删除表结构
- **数据操作**：插入、更新、删除数据
- **数据库管理**：获取数据库信息

### 5.2 项目结构
```
packages/postgresql/
├── src/
│   ├── index.ts
│   ├── server.ts
│   ├── tools/
│   │   ├── query.ts
│   │   ├── table.ts
│   │   ├── data.ts
│   │   └── database.ts
│   ├── api/
│   │   ├── client.ts
│   │   ├── query.ts
│   │   ├── table.ts
│   │   ├── data.ts
│   │   └── database.ts
│   ├── config/
│   │   ├── index.ts
│   │   └── schema.ts
│   ├── utils/
│   │   ├── logger.ts
│   │   ├── error.ts
│   │   └── cache.ts
│   └── types/
│       ├── index.ts
│       ├── query.ts
│       ├── table.ts
│       ├── data.ts
│       └── database.ts
├── tests/
├── Dockerfile
├── package.json
├── tsconfig.json
├── README.md
└── .env.example
```

### 5.3 实施步骤

- [ ] **Step 1: 创建项目结构**

```bash
mkdir -p packages/postgresql/src/{tools,api,config,utils,types}
mkdir -p packages/postgresql/tests/{unit,integration,fixtures}
```

- [ ] **Step 2: 创建 package.json**

```json
{
  "name": "@cn-mcp-servers/postgresql",
  "version": "1.0.0",
  "description": "PostgreSQL MCP Server - 提供 PostgreSQL 数据库查询和管理功能",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "ts-node src/index.ts",
    "start": "node dist/index.js",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint src --ext .ts",
    "lint:fix": "eslint src --ext .ts --fix"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "pg": "^8.11.0",
    "zod": "^3.22.0",
    "winston": "^3.11.0",
    "dotenv": "^16.3.0"
  },
  "devDependencies": {
    "@types/node": "^20.10.0",
    "@types/pg": "^8.10.0",
    "typescript": "^5.3.0",
    "ts-node": "^10.9.0",
    "jest": "^29.7.0",
    "ts-jest": "^29.1.0",
    "@types/jest": "^29.5.0",
    "eslint": "^8.54.0",
    "@typescript-eslint/eslint-plugin": "^6.13.0",
    "@typescript-eslint/parser": "^6.13.0"
  },
  "engines": {
    "node": ">=18.0.0"
  },
  "license": "MIT"
}
```

- [ ] **Step 3: 创建配置验证 schema**

```typescript
// packages/postgresql/src/config/schema.ts
import { z } from 'zod';

export const PostgreSQLConfigSchema = z.object({
  // PostgreSQL 连接配置
  host: z.string().min(1, 'PostgreSQL 主机不能为空'),
  port: z.number().int().positive().default(5432),
  user: z.string().min(1, 'PostgreSQL 用户名不能为空'),
  password: z.string().min(1, 'PostgreSQL 密码不能为空'),
  database: z.string().min(1, 'PostgreSQL 数据库名不能为空'),
  
  // 连接池配置
  max: z.number().int().positive().default(10),
  idleTimeoutMillis: z.number().int().positive().default(30000),
  connectionTimeoutMillis: z.number().int().positive().default(2000),
  
  // 日志配置
  logLevel: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  logFile: z.string().optional(),
  
  // 缓存配置
  cacheEnabled: z.boolean().default(true),
  cacheTtl: z.number().positive('缓存 TTL 必须为正数').default(300000),
});

export type PostgreSQLConfig = z.infer<typeof PostgreSQLConfigSchema>;
```

- [ ] **Step 4: 创建 MCP Server 基础实现**

```typescript
// packages/postgresql/src/server.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { configManager } from './config';
import { QueryTools } from './tools/query';
import { TableTools } from './tools/table';
import { DataTools } from './tools/data';
import { DatabaseTools } from './tools/database';

export class PostgreSQLMCPServer {
  private server: Server;
  private queryTools: QueryTools;
  private tableTools: TableTools;
  private dataTools: DataTools;
  private databaseTools: DatabaseTools;

  constructor() {
    this.server = new Server(
      {
        name: 'postgresql-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.queryTools = new QueryTools();
    this.tableTools = new TableTools();
    this.dataTools = new DataTools();
    this.databaseTools = new DatabaseTools();

    this.setupHandlers();
  }

  private setupHandlers(): void {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          ...this.queryTools.getTools(),
          ...this.tableTools.getTools(),
          ...this.dataTools.getTools(),
          ...this.databaseTools.getTools(),
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        let result: any;

        if (name.startsWith('postgresql_query_')) {
          result = await this.queryTools.handleToolCall(name, args);
        } else if (name.startsWith('postgresql_table_')) {
          result = await this.tableTools.handleToolCall(name, args);
        } else if (name.startsWith('postgresql_data_')) {
          result = await this.dataTools.handleToolCall(name, args);
        } else if (name.startsWith('postgresql_database_')) {
          result = await this.databaseTools.handleToolCall(name, args);
        } else {
          throw new Error(`未知的工具: ${name}`);
        }

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : '未知错误';
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ error: errorMessage }, null, 2),
            },
          ],
          isError: true,
        };
      }
    });
  }

  async start(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('PostgreSQL MCP Server 已启动');
  }
}
```

- [ ] **Step 5: 创建 Docker 配置**

```dockerfile
# packages/postgresql/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:18-alpine AS production

WORKDIR /app

RUN addgroup -g 1001 -S nodejs
RUN adduser -S postgresql -u 1001

COPY package*.json ./
RUN npm ci --only=production

COPY --from=builder /app/dist ./dist

RUN chown -R postgresql:nodejs /app
USER postgresql

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "process.exit(0)"

CMD ["node", "dist/index.js"]
```

- [ ] **Step 6: 创建环境变量示例**

```bash
# packages/postgresql/.env.example
# PostgreSQL 连接配置
POSTGRESQL_HOST=localhost
POSTGRESQL_PORT=5432
POSTGRESQL_USER=postgres
POSTGRESQL_PASSWORD=your_password
POSTGRESQL_DATABASE=your_database

# 连接池配置
POSTGRESQL_MAX=10
POSTGRESQL_IDLE_TIMEOUT_MILLIS=30000
POSTGRESQL_CONNECTION_TIMEOUT_MILLIS=2000

# 日志配置
POSTGRESQL_LOG_LEVEL=info
POSTGRESQL_LOG_FILE=./logs/postgresql.log

# 缓存配置
POSTGRESQL_CACHE_ENABLED=true
POSTGRESQL_CACHE_TTL=300000
```

- [ ] **Step 7: 创建 README 文档**

```markdown
# PostgreSQL MCP Server

PostgreSQL MCP Server 是一个基于 MCP 协议的 PostgreSQL 数据库集成服务，提供数据库查询、表结构管理、数据操作等功能。

## 功能特性

- **数据库查询**：执行 SQL 查询
- **表结构管理**：获取、创建、更新、删除表结构
- **数据操作**：插入、更新、删除数据
- **数据库管理**：获取数据库信息

## 快速开始

### 1. 环境准备

- Node.js 18.0 或更高版本
- PostgreSQL 数据库

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 文件为 `.env`，并填入 PostgreSQL 配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入以下配置：

```env
POSTGRESQL_HOST=localhost
POSTGRESQL_PORT=5432
POSTGRESQL_USER=postgres
POSTGRESQL_PASSWORD=your_password
POSTGRESQL_DATABASE=your_database
```

### 4. 构建项目

```bash
npm run build
```

### 5. 启动服务

```bash
npm start
```

## Docker 部署

### 1. 构建镜像

```bash
docker build -t cn-mcp-servers/postgresql:latest .
```

### 2. 运行容器

```bash
docker run -d \
  --name postgresql-mcp-server \
  -e POSTGRESQL_HOST=localhost \
  -e POSTGRESQL_PORT=5432 \
  -e POSTGRESQL_USER=postgres \
  -e POSTGRESQL_PASSWORD=your_password \
  -e POSTGRESQL_DATABASE=your_database \
  cn-mcp-servers/postgresql:latest
```

## 配置示例

### Claude Desktop 配置

```json
{
  "mcpServers": {
    "postgresql": {
      "command": "node",
      "args": ["/path/to/postgresql/dist/index.js"],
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

### Cursor IDE 配置

```json
{
  "mcp": {
    "servers": {
      "postgresql": {
        "command": "node",
        "args": ["/path/to/postgresql/dist/index.js"],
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

## API 文档

### 数据库查询工具

#### postgresql_query_execute

执行 SQL 查询。

**参数：**
- `sql`: SQL 查询语句
- `params`: 查询参数（可选）

#### postgresql_query_select

执行 SELECT 查询。

**参数：**
- `table`: 表名
- `columns`: 列名列表（可选）
- `where`: WHERE 条件（可选）
- `order`: ORDER BY 条件（可选）
- `limit`: LIMIT 数量（可选）
- `offset`: OFFSET 偏移（可选）

### 表结构管理工具

#### postgresql_table_list

获取数据库中的表列表。

**参数：**
- 无

#### postgresql_table_describe

获取表结构描述。

**参数：**
- `table`: 表名

#### postgresql_table_create

创建表。

**参数：**
- `table`: 表名
- `columns`: 列定义列表
- `options`: 表选项（可选）

#### postgresql_table_drop

删除表。

**参数：**
- `table`: 表名

### 数据操作工具

#### postgresql_data_insert

插入数据。

**参数：**
- `table`: 表名
- `data`: 要插入的数据

#### postgresql_data_update

更新数据。

**参数：**
- `table`: 表名
- `data`: 要更新的数据
- `where`: WHERE 条件

#### postgresql_data_delete

删除数据。

**参数：**
- `table`: 表名
- `where`: WHERE 条件

### 数据库管理工具

#### postgresql_database_info

获取数据库信息。

**参数：**
- 无

#### postgresql_database_tables

获取数据库中的表列表。

**参数：**
- 无

## 安全说明

- 本服务不保存用户密钥，所有敏感信息通过环境变量配置
- 支持 PostgreSQL 用户名密码认证
- 所有 SQL 查询都经过参数化处理，防止 SQL 注入

## 故障排除

### 1. 连接失败

检查环境变量配置是否正确，确保 PostgreSQL 服务正在运行。

### 2. 认证失败

检查用户名和密码是否正确。

### 3. 权限不足

确保 PostgreSQL 用户具有所需的权限。

## 许可证

MIT License
```

- [ ] **Step 8: 提交代码**

```bash
git add packages/postgresql/
git commit -m "feat(postgresql): 初始化 PostgreSQL MCP Server 项目结构"
```

## 6. 总结

通过以上任务，我们完成了所有 MCP Server 的实现计划，包括：

1. **Notion MCP Server**：提供数据库、页面、块管理功能
2. **GitHub MCP Server**：提供仓库、Issue、PR、代码管理功能
3. **GitLab MCP Server**：提供项目、Issue、MR、代码管理功能
4. **MySQL MCP Server**：提供数据库查询、表结构、数据操作功能
5. **PostgreSQL MCP Server**：提供数据库查询、表结构、数据操作功能

所有 MCP Server 都采用相同的模块化架构，确保一致的开发体验和代码质量。每个服务都提供了完整的 Docker 配置、环境变量示例、README 文档和配置示例。

---

**文档版本**：1.0
**创建日期**：2026-05-20
**作者**：CN MCP Servers 项目组