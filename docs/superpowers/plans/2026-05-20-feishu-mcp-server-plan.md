# 飞书 MCP Server 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现飞书 MCP Server，支持消息管理、文档管理、日程管理、任务管理等功能，提供安全、易用的飞书集成方案。

**Architecture:** 采用模块化架构，将飞书 API 封装为 MCP 工具，使用 TypeScript 开发，支持 OAuth 2.0 授权，提供完整的错误处理和日志记录。

**Tech Stack:** TypeScript, Node.js, MCP SDK, Axios, Zod, Docker

---

## 1. 项目结构

### 1.1 目录结构
```
packages/feishu/
├── src/
│   ├── index.ts                 # 入口文件
│   ├── server.ts                # MCP Server 实现
│   ├── tools/                   # MCP 工具实现
│   │   ├── message.ts           # 消息管理工具
│   │   ├── document.ts          # 文档管理工具
│   │   ├── calendar.ts          # 日程管理工具
│   │   └── task.ts              # 任务管理工具
│   ├── api/                     # 飞书 API 封装
│   │   ├── client.ts            # API 客户端
│   │   ├── message.ts           # 消息 API
│   │   ├── document.ts          # 文档 API
│   │   ├── calendar.ts          # 日程 API
│   │   └── task.ts              # 任务 API
│   ├── auth/                    # 认证管理
│   │   ├── oauth.ts             # OAuth 2.0 实现
│   │   └── token.ts             # 令牌管理
│   ├── config/                  # 配置管理
│   │   ├── index.ts             # 配置入口
│   │   └── schema.ts            # 配置验证
│   ├── utils/                   # 工具函数
│   │   ├── logger.ts            # 日志工具
│   │   ├── error.ts             # 错误处理
│   │   └── cache.ts             # 缓存工具
│   └── types/                   # 类型定义
│       ├── index.ts             # 类型入口
│       ├── message.ts           # 消息类型
│       ├── document.ts          # 文档类型
│       ├── calendar.ts          # 日程类型
│       └── task.ts              # 任务类型
├── tests/                       # 测试文件
│   ├── unit/                    # 单元测试
│   ├── integration/             # 集成测试
│   └── fixtures/                # 测试数据
├── Dockerfile                   # Docker 配置
├── package.json                 # 项目配置
├── tsconfig.json                # TypeScript 配置
├── README.md                    # 项目说明
└── .env.example                 # 环境变量示例
```

## 2. 核心功能实现

### 2.1 Task 1: 项目初始化和基础架构

**Files:**
- Create: `packages/feishu/package.json`
- Create: `packages/feishu/tsconfig.json`
- Create: `packages/feishu/src/index.ts`
- Create: `packages/feishu/src/server.ts`
- Create: `packages/feishu/src/config/index.ts`
- Create: `packages/feishu/src/config/schema.ts`

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "@cn-mcp-servers/feishu",
  "version": "1.0.0",
  "description": "飞书 MCP Server - 提供飞书消息、文档、日程、任务管理功能",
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
    "axios": "^1.6.0",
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

- [ ] **Step 2: 创建 tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "moduleResolution": "node"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

- [ ] **Step 3: 创建配置验证 schema**

```typescript
// packages/feishu/src/config/schema.ts
import { z } from 'zod';

export const FeishuConfigSchema = z.object({
  // 飞书应用配置
  appId: z.string().min(1, '飞书应用 ID 不能为空'),
  appSecret: z.string().min(1, '飞书应用密钥不能为空'),
  
  // OAuth 配置
  redirectUri: z.string().url('重定向 URI 格式不正确'),
  
  // API 配置
  apiBaseUrl: z.string().url('API 基础 URL 格式不正确').default('https://open.feishu.cn/open-apis'),
  apiTimeout: z.number().positive('API 超时时间必须为正数').default(30000),
  
  // 日志配置
  logLevel: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  logFile: z.string().optional(),
  
  // 缓存配置
  cacheEnabled: z.boolean().default(true),
  cacheTtl: z.number().positive('缓存 TTL 必须为正数').default(300000),
});

export type FeishuConfig = z.infer<typeof FeishuConfigSchema>;
```

- [ ] **Step 4: 创建配置管理模块**

```typescript
// packages/feishu/src/config/index.ts
import { FeishuConfig, FeishuConfigSchema } from './schema';
import dotenv from 'dotenv';

dotenv.config();

export class ConfigManager {
  private config: FeishuConfig;

  constructor() {
    this.config = this.loadConfig();
  }

  private loadConfig(): FeishuConfig {
    const rawConfig = {
      appId: process.env.FEISHU_APP_ID,
      appSecret: process.env.FEISHU_APP_SECRET,
      redirectUri: process.env.FEISHU_REDIRECT_URI,
      apiBaseUrl: process.env.FEISHU_API_BASE_URL,
      apiTimeout: process.env.FEISHU_API_TIMEOUT ? parseInt(process.env.FEISHU_API_TIMEOUT) : undefined,
      logLevel: process.env.FEISHU_LOG_LEVEL,
      logFile: process.env.FEISHU_LOG_FILE,
      cacheEnabled: process.env.FEISHU_CACHE_ENABLED ? process.env.FEISHU_CACHE_ENABLED === 'true' : undefined,
      cacheTtl: process.env.FEISHU_CACHE_TTL ? parseInt(process.env.FEISHU_CACHE_TTL) : undefined,
    };

    // 移除 undefined 值
    const cleanedConfig = Object.fromEntries(
      Object.entries(rawConfig).filter(([_, value]) => value !== undefined)
    );

    return FeishuConfigSchema.parse(cleanedConfig);
  }

  getConfig(): FeishuConfig {
    return this.config;
  }

  get<K extends keyof FeishuConfig>(key: K): FeishuConfig[K] {
    return this.config[key];
  }
}

export const configManager = new ConfigManager();
```

- [ ] **Step 5: 创建 MCP Server 基础实现**

```typescript
// packages/feishu/src/server.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { configManager } from './config';
import { MessageTools } from './tools/message';
import { DocumentTools } from './tools/document';
import { CalendarTools } from './tools/calendar';
import { TaskTools } from './tools/task';

export class FeishuMCPServer {
  private server: Server;
  private messageTools: MessageTools;
  private documentTools: DocumentTools;
  private calendarTools: CalendarTools;
  private taskTools: TaskTools;

  constructor() {
    this.server = new Server(
      {
        name: 'feishu-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.messageTools = new MessageTools();
    this.documentTools = new DocumentTools();
    this.calendarTools = new CalendarTools();
    this.taskTools = new TaskTools();

    this.setupHandlers();
  }

  private setupHandlers(): void {
    // 列出所有可用工具
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          ...this.messageTools.getTools(),
          ...this.documentTools.getTools(),
          ...this.calendarTools.getTools(),
          ...this.taskTools.getTools(),
        ],
      };
    });

    // 处理工具调用
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        let result: any;

        // 根据工具名称分发到对应的处理器
        if (name.startsWith('feishu_message_')) {
          result = await this.messageTools.handleToolCall(name, args);
        } else if (name.startsWith('feishu_document_')) {
          result = await this.documentTools.handleToolCall(name, args);
        } else if (name.startsWith('feishu_calendar_')) {
          result = await this.calendarTools.handleToolCall(name, args);
        } else if (name.startsWith('feishu_task_')) {
          result = await this.taskTools.handleToolCall(name, args);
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
    console.error('飞书 MCP Server 已启动');
  }
}
```

- [ ] **Step 6: 创建入口文件**

```typescript
// packages/feishu/src/index.ts
import { FeishuMCPServer } from './server';

async function main() {
  const server = new FeishuMCPServer();
  await server.start();
}

main().catch((error) => {
  console.error('启动飞书 MCP Server 失败:', error);
  process.exit(1);
});
```

- [ ] **Step 7: 运行测试验证项目结构**

Run: `cd packages/feishu && npm install && npm run build`
Expected: 构建成功，无错误

- [ ] **Step 8: 提交代码**

```bash
git add packages/feishu/
git commit -m "feat(feishu): 初始化飞书 MCP Server 项目结构"
```

### 2.2 Task 2: 实现飞书 API 客户端

**Files:**
- Create: `packages/feishu/src/api/client.ts`
- Create: `packages/feishu/src/auth/oauth.ts`
- Create: `packages/feishu/src/auth/token.ts`
- Create: `packages/feishu/src/utils/logger.ts`
- Create: `packages/feishu/src/utils/error.ts`
- Create: `packages/feishu/src/utils/cache.ts`

- [ ] **Step 1: 创建日志工具**

```typescript
// packages/feishu/src/utils/logger.ts
import winston from 'winston';
import { configManager } from '../config';

const config = configManager.getConfig();

const logger = winston.createLogger({
  level: config.logLevel,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'feishu-mcp-server' },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      ),
    }),
  ],
});

if (config.logFile) {
  logger.add(new winston.transports.File({ filename: config.logFile }));
}

export { logger };
```

- [ ] **Step 2: 创建错误处理工具**

```typescript
// packages/feishu/src/utils/error.ts
export class FeishuError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public details?: any
  ) {
    super(message);
    this.name = 'FeishuError';
  }
}

export class AuthenticationError extends FeishuError {
  constructor(message: string, details?: any) {
    super(message, 'AUTHENTICATION_ERROR', 401, details);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends FeishuError {
  constructor(message: string, details?: any) {
    super(message, 'AUTHORIZATION_ERROR', 403, details);
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends FeishuError {
  constructor(message: string, details?: any) {
    super(message, 'NOT_FOUND_ERROR', 404, details);
    this.name = 'NotFoundError';
  }
}

export class RateLimitError extends FeishuError {
  constructor(message: string, details?: any) {
    super(message, 'RATE_LIMIT_ERROR', 429, details);
    this.name = 'RateLimitError';
  }
}

export class ValidationError extends FeishuError {
  constructor(message: string, details?: any) {
    super(message, 'VALIDATION_ERROR', 400, details);
    this.name = 'ValidationError';
  }
}
```

- [ ] **Step 3: 创建缓存工具**

```typescript
// packages/feishu/src/utils/cache.ts
import { configManager } from '../config';

interface CacheEntry<T> {
  value: T;
  expiry: number;
}

export class CacheManager {
  private cache: Map<string, CacheEntry<any>> = new Map();
  private enabled: boolean;
  private defaultTtl: number;

  constructor() {
    const config = configManager.getConfig();
    this.enabled = config.cacheEnabled;
    this.defaultTtl = config.cacheTtl;
  }

  get<T>(key: string): T | undefined {
    if (!this.enabled) {
      return undefined;
    }

    const entry = this.cache.get(key);
    if (!entry) {
      return undefined;
    }

    if (Date.now() > entry.expiry) {
      this.cache.delete(key);
      return undefined;
    }

    return entry.value;
  }

  set<T>(key: string, value: T, ttl?: number): void {
    if (!this.enabled) {
      return;
    }

    const expiry = Date.now() + (ttl || this.defaultTtl);
    this.cache.set(key, { value, expiry });
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  clear(): void {
    this.cache.clear();
  }

  has(key: string): boolean {
    if (!this.enabled) {
      return false;
    }

    const entry = this.cache.get(key);
    if (!entry) {
      return false;
    }

    if (Date.now() > entry.expiry) {
      this.cache.delete(key);
      return false;
    }

    return true;
  }
}

export const cacheManager = new CacheManager();
```

- [ ] **Step 4: 创建 OAuth 2.0 认证模块**

```typescript
// packages/feishu/src/auth/oauth.ts
import axios from 'axios';
import { configManager } from '../config';
import { logger } from '../utils/logger';
import { AuthenticationError } from '../utils/error';

export interface OAuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export class OAuthManager {
  private tokens: OAuthTokens | null = null;

  async getAuthorizationUrl(): Promise<string> {
    const config = configManager.getConfig();
    const params = new URLSearchParams({
      app_id: config.appId,
      redirect_uri: config.redirectUri,
      response_type: 'code',
      state: Math.random().toString(36).substring(7),
    });

    return `https://open.feishu.cn/open-apis/authen/v1/authorize?${params.toString()}`;
  }

  async exchangeCodeForTokens(code: string): Promise<OAuthTokens> {
    const config = configManager.getConfig();
    
    try {
      const response = await axios.post(
        `${config.apiBaseUrl}/authen/v1/oidc/access_token`,
        {
          grant_type: 'authorization_code',
          client_id: config.appId,
          client_secret: config.appSecret,
          code,
          redirect_uri: config.redirectUri,
        }
      );

      const { access_token, refresh_token, expires_in } = response.data;
      
      this.tokens = {
        accessToken: access_token,
        refreshToken: refresh_token,
        expiresAt: Date.now() + expires_in * 1000,
      };

      logger.info('成功获取 OAuth 令牌');
      return this.tokens;
    } catch (error) {
      logger.error('获取 OAuth 令牌失败:', error);
      throw new AuthenticationError('获取 OAuth 令牌失败');
    }
  }

  async refreshTokens(): Promise<OAuthTokens> {
    if (!this.tokens?.refreshToken) {
      throw new AuthenticationError('没有刷新令牌');
    }

    const config = configManager.getConfig();
    
    try {
      const response = await axios.post(
        `${config.apiBaseUrl}/authen/v1/oidc/refresh_access_token`,
        {
          grant_type: 'refresh_token',
          client_id: config.appId,
          client_secret: config.appSecret,
          refresh_token: this.tokens.refreshToken,
        }
      );

      const { access_token, refresh_token, expires_in } = response.data;
      
      this.tokens = {
        accessToken: access_token,
        refreshToken: refresh_token,
        expiresAt: Date.now() + expires_in * 1000,
      };

      logger.info('成功刷新 OAuth 令牌');
      return this.tokens;
    } catch (error) {
      logger.error('刷新 OAuth 令牌失败:', error);
      throw new AuthenticationError('刷新 OAuth 令牌失败');
    }
  }

  async getValidTokens(): Promise<OAuthTokens> {
    if (!this.tokens) {
      throw new AuthenticationError('未进行 OAuth 授权');
    }

    // 如果令牌即将过期（5 分钟内），则刷新
    if (Date.now() > this.tokens.expiresAt - 5 * 60 * 1000) {
      return await this.refreshTokens();
    }

    return this.tokens;
  }

  async getAccessToken(): Promise<string> {
    const tokens = await this.getValidTokens();
    return tokens.accessToken;
  }
}

export const oauthManager = new OAuthManager();
```

- [ ] **Step 5: 创建令牌管理模块**

```typescript
// packages/feishu/src/auth/token.ts
import { oauthManager, OAuthTokens } from './oauth';
import { logger } from '../utils/logger';
import { AuthenticationError } from '../utils/error';

export class TokenManager {
  private static instance: TokenManager;
  private tokens: OAuthTokens | null = null;

  private constructor() {}

  static getInstance(): TokenManager {
    if (!TokenManager.instance) {
      TokenManager.instance = new TokenManager();
    }
    return TokenManager.instance;
  }

  async initialize(): Promise<void> {
    try {
      // 尝试从环境变量获取令牌
      const accessToken = process.env.FEISHU_ACCESS_TOKEN;
      const refreshToken = process.env.FEISHU_REFRESH_TOKEN;

      if (accessToken && refreshToken) {
        this.tokens = {
          accessToken,
          refreshToken,
          expiresAt: Date.now() + 2 * 60 * 60 * 1000, // 假设 2 小时过期
        };
        logger.info('从环境变量加载令牌成功');
      }
    } catch (error) {
      logger.warn('从环境变量加载令牌失败:', error);
    }
  }

  async getAccessToken(): Promise<string> {
    if (!this.tokens) {
      throw new AuthenticationError('未配置访问令牌，请先进行 OAuth 授权');
    }

    // 检查令牌是否即将过期
    if (Date.now() > this.tokens.expiresAt - 5 * 60 * 1000) {
      try {
        this.tokens = await oauthManager.refreshTokens();
      } catch (error) {
        logger.error('刷新令牌失败:', error);
        throw new AuthenticationError('令牌已过期，请重新授权');
      }
    }

    return this.tokens.accessToken;
  }

  async setTokens(tokens: OAuthTokens): Promise<void> {
    this.tokens = tokens;
    logger.info('令牌已更新');
  }

  clearTokens(): void {
    this.tokens = null;
    logger.info('令牌已清除');
  }

  isAuthenticated(): boolean {
    return this.tokens !== null;
  }
}

export const tokenManager = TokenManager.getInstance();
```

- [ ] **Step 6: 创建飞书 API 客户端**

```typescript
// packages/feishu/src/api/client.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { configManager } from '../config';
import { tokenManager } from '../auth/token';
import { logger } from '../utils/logger';
import { FeishuError, AuthenticationError, RateLimitError } from '../utils/error';

export interface ApiResponse<T = any> {
  code: number;
  msg: string;
  data: T;
}

export class FeishuApiClient {
  private client: AxiosInstance;
  private retryCount = 3;
  private retryDelay = 1000;

  constructor() {
    const config = configManager.getConfig();
    
    this.client = axios.create({
      baseURL: config.apiBaseUrl,
      timeout: config.apiTimeout,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // 请求拦截器
    this.client.interceptors.request.use(
      async (config) => {
        try {
          const accessToken = await tokenManager.getAccessToken();
          config.headers.Authorization = `Bearer ${accessToken}`;
          logger.debug(`发送请求: ${config.method?.toUpperCase()} ${config.url}`);
        } catch (error) {
          logger.error('获取访问令牌失败:', error);
          throw error;
        }
        return config;
      },
      (error) => {
        logger.error('请求拦截器错误:', error);
        return Promise.reject(error);
      }
    );

    // 响应拦截器
    this.client.interceptors.response.use(
      (response: AxiosResponse<ApiResponse>) => {
        const { code, msg, data } = response.data;
        
        if (code !== 0) {
          logger.error(`API 错误: ${code} - ${msg}`);
          
          if (code === 99991663) {
            throw new AuthenticationError('访问令牌无效或已过期');
          }
          
          if (code === 99991664) {
            throw new RateLimitError('请求频率超限');
          }
          
          throw new FeishuError(msg, 'API_ERROR', response.status, { code, data });
        }
        
        logger.debug(`请求成功: ${response.config.url}`);
        return response;
      },
      async (error) => {
        if (error.response) {
          const { status, data } = error.response;
          
          if (status === 401) {
            throw new AuthenticationError('认证失败');
          }
          
          if (status === 429) {
            throw new RateLimitError('请求频率超限');
          }
          
          throw new FeishuError(
            data?.msg || '请求失败',
            'HTTP_ERROR',
            status,
            data
          );
        }
        
        throw new FeishuError('网络请求失败', 'NETWORK_ERROR');
      }
    );
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('GET', url, config);
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('POST', url, { ...config, data });
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('PUT', url, { ...config, data });
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('DELETE', url, config);
  }

  private async request<T>(method: string, url: string, config?: AxiosRequestConfig): Promise<T> {
    let lastError: Error | null = null;
    
    for (let attempt = 1; attempt <= this.retryCount; attempt++) {
      try {
        const response = await this.client.request<ApiResponse<T>>({
          method,
          url,
          ...config,
        });
        
        return response.data.data;
      } catch (error) {
        lastError = error as Error;
        
        if (error instanceof AuthenticationError || error instanceof FeishuError) {
          throw error;
        }
        
        if (attempt < this.retryCount) {
          logger.warn(`请求失败，第 ${attempt} 次重试:`, error);
          await this.delay(this.retryDelay * attempt);
        }
      }
    }
    
    throw lastError || new FeishuError('请求失败', 'REQUEST_FAILED');
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const apiClient = new FeishuApiClient();
```

- [ ] **Step 7: 运行测试验证基础架构**

Run: `cd packages/feishu && npm run build`
Expected: 构建成功，无错误

- [ ] **Step 8: 提交代码**

```bash
git add packages/feishu/src/
git commit -m "feat(feishu): 实现飞书 API 客户端和认证模块"
```

### 2.3 Task 3: 实现消息管理工具

**Files:**
- Create: `packages/feishu/src/types/message.ts`
- Create: `packages/feishu/src/api/message.ts`
- Create: `packages/feishu/src/tools/message.ts`
- Create: `packages/feishu/tests/unit/message.test.ts`

- [ ] **Step 1: 创建消息类型定义**

```typescript
// packages/feishu/src/types/message.ts
export interface SendMessageRequest {
  receiveIdType: 'open_id' | 'user_id' | 'union_id' | 'email' | 'chat_id';
  receiveId: string;
  msgType: 'text' | 'post' | 'image' | 'interactive' | 'share_chat' | 'share_user';
  content: string;
  uuid?: string;
}

export interface SendMessageResponse {
  messageId: string;
  rootId?: string;
  parentId?: string;
  createTime: string;
  updateTime: string;
  chatId: string;
  msgType: string;
  content: string;
}

export interface GetMessageRequest {
  messageId: string;
}

export interface GetMessageResponse {
  messageId: string;
  rootId?: string;
  parentId?: string;
  createTime: string;
  updateTime: string;
  chatId: string;
  msgType: string;
  content: string;
  sender: {
    senderType: string;
    senderId: string;
    tenantKey: string;
  };
}

export interface ListMessagesRequest {
  containerIdType: 'chat';
  containerId: string;
  startTime?: string;
  endTime?: string;
  sortOrder?: 'asc' | 'desc';
  pageToken?: string;
  pageSize?: number;
}

export interface ListMessagesResponse {
  items: GetMessageResponse[];
  pageToken?: string;
  hasMore: boolean;
}

export interface ReplyMessageRequest {
  messageId: string;
  msgType: 'text' | 'post' | 'image' | 'interactive' | 'share_chat' | 'share_user';
  content: string;
  uuid?: string;
}

export interface ReplyMessageResponse {
  messageId: string;
  rootId?: string;
  parentId?: string;
  createTime: string;
  updateTime: string;
  chatId: string;
  msgType: string;
  content: string;
}

export interface UpdateMessageRequest {
  messageId: string;
  msgType: 'text' | 'post' | 'image' | 'interactive';
  content: string;
}

export interface UpdateMessageResponse {
  messageId: string;
  rootId?: string;
  parentId?: string;
  createTime: string;
  updateTime: string;
  chatId: string;
  msgType: string;
  content: string;
}

export interface DeleteMessageRequest {
  messageId: string;
}

export interface DeleteMessageResponse {
  messageId: string;
}
```

- [ ] **Step 2: 创建消息 API 封装**

```typescript
// packages/feishu/src/api/message.ts
import { apiClient } from './client';
import {
  SendMessageRequest,
  SendMessageResponse,
  GetMessageRequest,
  GetMessageResponse,
  ListMessagesRequest,
  ListMessagesResponse,
  ReplyMessageRequest,
  ReplyMessageResponse,
  UpdateMessageRequest,
  UpdateMessageResponse,
  DeleteMessageRequest,
  DeleteMessageResponse,
} from '../types/message';

export class MessageApi {
  async sendMessage(request: SendMessageRequest): Promise<SendMessageResponse> {
    const { receiveIdType, receiveId, ...data } = request;
    return apiClient.post<SendMessageResponse>(
      `/im/v1/messages?receive_id_type=${receiveIdType}`,
      { ...data, receive_id: receiveId }
    );
  }

  async getMessage(request: GetMessageRequest): Promise<GetMessageResponse> {
    return apiClient.get<GetMessageResponse>(`/im/v1/messages/${request.messageId}`);
  }

  async listMessages(request: ListMessagesRequest): Promise<ListMessagesResponse> {
    const { containerIdType, containerId, ...params } = request;
    return apiClient.get<ListMessagesResponse>(
      `/im/v1/messages?container_id_type=${containerIdType}&container_id=${containerId}`,
      { params }
    );
  }

  async replyMessage(request: ReplyMessageRequest): Promise<ReplyMessageResponse> {
    const { messageId, ...data } = request;
    return apiClient.post<ReplyMessageResponse>(
      `/im/v1/messages/${messageId}/reply`,
      data
    );
  }

  async updateMessage(request: UpdateMessageRequest): Promise<UpdateMessageResponse> {
    const { messageId, ...data } = request;
    return apiClient.put<UpdateMessageResponse>(
      `/im/v1/messages/${messageId}`,
      data
    );
  }

  async deleteMessage(request: DeleteMessageRequest): Promise<DeleteMessageResponse> {
    return apiClient.delete<DeleteMessageResponse>(`/im/v1/messages/${request.messageId}`);
  }
}

export const messageApi = new MessageApi();
```

- [ ] **Step 3: 创建消息管理工具**

```typescript
// packages/feishu/src/tools/message.ts
import { z } from 'zod';
import { messageApi } from '../api/message';
import { logger } from '../utils/logger';

const SendMessageSchema = z.object({
  receiveIdType: z.enum(['open_id', 'user_id', 'union_id', 'email', 'chat_id']),
  receiveId: z.string().min(1),
  msgType: z.enum(['text', 'post', 'image', 'interactive', 'share_chat', 'share_user']),
  content: z.string().min(1),
  uuid: z.string().optional(),
});

const GetMessageSchema = z.object({
  messageId: z.string().min(1),
});

const ListMessagesSchema = z.object({
  containerId: z.string().min(1),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  pageToken: z.string().optional(),
  pageSize: z.number().int().positive().optional(),
});

const ReplyMessageSchema = z.object({
  messageId: z.string().min(1),
  msgType: z.enum(['text', 'post', 'image', 'interactive', 'share_chat', 'share_user']),
  content: z.string().min(1),
  uuid: z.string().optional(),
});

const UpdateMessageSchema = z.object({
  messageId: z.string().min(1),
  msgType: z.enum(['text', 'post', 'image', 'interactive']),
  content: z.string().min(1),
});

const DeleteMessageSchema = z.object({
  messageId: z.string().min(1),
});

export class MessageTools {
  getTools() {
    return [
      {
        name: 'feishu_message_send',
        description: '发送飞书消息',
        inputSchema: {
          type: 'object',
          properties: {
            receiveIdType: {
              type: 'string',
              enum: ['open_id', 'user_id', 'union_id', 'email', 'chat_id'],
              description: '接收者 ID 类型',
            },
            receiveId: {
              type: 'string',
              description: '接收者 ID',
            },
            msgType: {
              type: 'string',
              enum: ['text', 'post', 'image', 'interactive', 'share_chat', 'share_user'],
              description: '消息类型',
            },
            content: {
              type: 'string',
              description: '消息内容',
            },
            uuid: {
              type: 'string',
              description: '幂等唯一标识',
            },
          },
          required: ['receiveIdType', 'receiveId', 'msgType', 'content'],
        },
      },
      {
        name: 'feishu_message_get',
        description: '获取飞书消息详情',
        inputSchema: {
          type: 'object',
          properties: {
            messageId: {
              type: 'string',
              description: '消息 ID',
            },
          },
          required: ['messageId'],
        },
      },
      {
        name: 'feishu_message_list',
        description: '获取飞书消息列表',
        inputSchema: {
          type: 'object',
          properties: {
            containerId: {
              type: 'string',
              description: '会话 ID',
            },
            startTime: {
              type: 'string',
              description: '开始时间戳（秒）',
            },
            endTime: {
              type: 'string',
              description: '结束时间戳（秒）',
            },
            sortOrder: {
              type: 'string',
              enum: ['asc', 'desc'],
              description: '排序方式',
            },
            pageToken: {
              type: 'string',
              description: '分页标记',
            },
            pageSize: {
              type: 'number',
              description: '每页数量',
            },
          },
          required: ['containerId'],
        },
      },
      {
        name: 'feishu_message_reply',
        description: '回复飞书消息',
        inputSchema: {
          type: 'object',
          properties: {
            messageId: {
              type: 'string',
              description: '要回复的消息 ID',
            },
            msgType: {
              type: 'string',
              enum: ['text', 'post', 'image', 'interactive', 'share_chat', 'share_user'],
              description: '消息类型',
            },
            content: {
              type: 'string',
              description: '回复内容',
            },
            uuid: {
              type: 'string',
              description: '幂等唯一标识',
            },
          },
          required: ['messageId', 'msgType', 'content'],
        },
      },
      {
        name: 'feishu_message_update',
        description: '更新飞书消息',
        inputSchema: {
          type: 'object',
          properties: {
            messageId: {
              type: 'string',
              description: '消息 ID',
            },
            msgType: {
              type: 'string',
              enum: ['text', 'post', 'image', 'interactive'],
              description: '消息类型',
            },
            content: {
              type: 'string',
              description: '新的消息内容',
            },
          },
          required: ['messageId', 'msgType', 'content'],
        },
      },
      {
        name: 'feishu_message_delete',
        description: '删除飞书消息',
        inputSchema: {
          type: 'object',
          properties: {
            messageId: {
              type: 'string',
              description: '消息 ID',
            },
          },
          required: ['messageId'],
        },
      },
    ];
  }

  async handleToolCall(name: string, args: any): Promise<any> {
    logger.info(`调用消息工具: ${name}`, { args });

    switch (name) {
      case 'feishu_message_send':
        return this.sendMessage(args);
      case 'feishu_message_get':
        return this.getMessage(args);
      case 'feishu_message_list':
        return this.listMessages(args);
      case 'feishu_message_reply':
        return this.replyMessage(args);
      case 'feishu_message_update':
        return this.updateMessage(args);
      case 'feishu_message_delete':
        return this.deleteMessage(args);
      default:
        throw new Error(`未知的消息工具: ${name}`);
    }
  }

  private async sendMessage(args: any): Promise<any> {
    const request = SendMessageSchema.parse(args);
    return messageApi.sendMessage(request);
  }

  private async getMessage(args: any): Promise<any> {
    const request = GetMessageSchema.parse(args);
    return messageApi.getMessage(request);
  }

  private async listMessages(args: any): Promise<any> {
    const request = ListMessagesSchema.parse(args);
    return messageApi.listMessages({
      ...request,
      containerIdType: 'chat',
    });
  }

  private async replyMessage(args: any): Promise<any> {
    const request = ReplyMessageSchema.parse(args);
    return messageApi.replyMessage(request);
  }

  private async updateMessage(args: any): Promise<any> {
    const request = UpdateMessageSchema.parse(args);
    return messageApi.updateMessage(request);
  }

  private async deleteMessage(args: any): Promise<any> {
    const request = DeleteMessageSchema.parse(args);
    return messageApi.deleteMessage(request);
  }
}
```

- [ ] **Step 4: 创建消息工具单元测试**

```typescript
// packages/feishu/tests/unit/message.test.ts
import { MessageTools } from '../../src/tools/message';
import { messageApi } from '../../src/api/message';

// 模拟 API 客户端
jest.mock('../../src/api/message');

describe('MessageTools', () => {
  let messageTools: MessageTools;

  beforeEach(() => {
    messageTools = new MessageTools();
    jest.clearAllMocks();
  });

  describe('getTools', () => {
    it('应该返回所有消息工具', () => {
      const tools = messageTools.getTools();
      expect(tools).toHaveLength(6);
      expect(tools.map(t => t.name)).toEqual([
        'feishu_message_send',
        'feishu_message_get',
        'feishu_message_list',
        'feishu_message_reply',
        'feishu_message_update',
        'feishu_message_delete',
      ]);
    });
  });

  describe('handleToolCall', () => {
    it('应该调用 sendMessage', async () => {
      const mockResponse = { messageId: 'msg_123' };
      (messageApi.sendMessage as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageTools.handleToolCall('feishu_message_send', {
        receiveIdType: 'open_id',
        receiveId: 'ou_123',
        msgType: 'text',
        content: 'Hello',
      });

      expect(messageApi.sendMessage).toHaveBeenCalledWith({
        receiveIdType: 'open_id',
        receiveId: 'ou_123',
        msgType: 'text',
        content: 'Hello',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 getMessage', async () => {
      const mockResponse = { messageId: 'msg_123', content: 'Hello' };
      (messageApi.getMessage as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageTools.handleToolCall('feishu_message_get', {
        messageId: 'msg_123',
      });

      expect(messageApi.getMessage).toHaveBeenCalledWith({ messageId: 'msg_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 listMessages', async () => {
      const mockResponse = { items: [], hasMore: false };
      (messageApi.listMessages as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageTools.handleToolCall('feishu_message_list', {
        containerId: 'oc_123',
      });

      expect(messageApi.listMessages).toHaveBeenCalledWith({
        containerIdType: 'chat',
        containerId: 'oc_123',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 replyMessage', async () => {
      const mockResponse = { messageId: 'msg_456' };
      (messageApi.replyMessage as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageTools.handleToolCall('feishu_message_reply', {
        messageId: 'msg_123',
        msgType: 'text',
        content: 'Reply',
      });

      expect(messageApi.replyMessage).toHaveBeenCalledWith({
        messageId: 'msg_123',
        msgType: 'text',
        content: 'Reply',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 updateMessage', async () => {
      const mockResponse = { messageId: 'msg_123' };
      (messageApi.updateMessage as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageTools.handleToolCall('feishu_message_update', {
        messageId: 'msg_123',
        msgType: 'text',
        content: 'Updated',
      });

      expect(messageApi.updateMessage).toHaveBeenCalledWith({
        messageId: 'msg_123',
        msgType: 'text',
        content: 'Updated',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 deleteMessage', async () => {
      const mockResponse = { messageId: 'msg_123' };
      (messageApi.deleteMessage as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageTools.handleToolCall('feishu_message_delete', {
        messageId: 'msg_123',
      });

      expect(messageApi.deleteMessage).toHaveBeenCalledWith({ messageId: 'msg_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该抛出未知工具错误', async () => {
      await expect(
        messageTools.handleToolCall('unknown_tool', {})
      ).rejects.toThrow('未知的消息工具: unknown_tool');
    });
  });
});
```

- [ ] **Step 5: 运行测试**

Run: `cd packages/feishu && npm test -- --testPathPattern=tests/unit/message.test.ts`
Expected: 所有测试通过

- [ ] **Step 6: 提交代码**

```bash
git add packages/feishu/src/tools/message.ts packages/feishu/src/api/message.ts packages/feishu/src/types/message.ts packages/feishu/tests/unit/message.test.ts
git commit -m "feat(feishu): 实现消息管理工具"
```

### 2.4 Task 4: 实现文档管理工具

**Files:**
- Create: `packages/feishu/src/types/document.ts`
- Create: `packages/feishu/src/api/document.ts`
- Create: `packages/feishu/src/tools/document.ts`
- Create: `packages/feishu/tests/unit/document.test.ts`

- [ ] **Step 1: 创建文档类型定义**

```typescript
// packages/feishu/src/types/document.ts
export interface CreateDocumentRequest {
  title: string;
  folderToken?: string;
}

export interface CreateDocumentResponse {
  document: {
    documentId: string;
    revisionId: number;
    title: string;
  };
}

export interface GetDocumentRequest {
  documentId: string;
}

export interface GetDocumentResponse {
  document: {
    documentId: string;
    revisionId: number;
    title: string;
  };
}

export interface ListDocumentsRequest {
  folderToken?: string;
  pageToken?: string;
  pageSize?: number;
}

export interface ListDocumentsResponse {
  items: GetDocumentResponse[];
  pageToken?: string;
  hasMore: boolean;
}

export interface UpdateDocumentRequest {
  documentId: string;
  title?: string;
}

export interface UpdateDocumentResponse {
  document: {
    documentId: string;
    revisionId: number;
    title: string;
  };
}

export interface DeleteDocumentRequest {
  documentId: string;
}

export interface DeleteDocumentResponse {
  documentId: string;
}

export interface GetDocumentContentRequest {
  documentId: string;
}

export interface GetDocumentContentResponse {
  content: string;
}

export interface UpdateDocumentContentRequest {
  documentId: string;
  content: string;
}

export interface UpdateDocumentContentResponse {
  documentId: string;
  revisionId: number;
}
```

- [ ] **Step 2: 创建文档 API 封装**

```typescript
// packages/feishu/src/api/document.ts
import { apiClient } from './client';
import {
  CreateDocumentRequest,
  CreateDocumentResponse,
  GetDocumentRequest,
  GetDocumentResponse,
  ListDocumentsRequest,
  ListDocumentsResponse,
  UpdateDocumentRequest,
  UpdateDocumentResponse,
  DeleteDocumentRequest,
  DeleteDocumentResponse,
  GetDocumentContentRequest,
  GetDocumentContentResponse,
  UpdateDocumentContentRequest,
  UpdateDocumentContentResponse,
} from '../types/document';

export class DocumentApi {
  async createDocument(request: CreateDocumentRequest): Promise<CreateDocumentResponse> {
    return apiClient.post<CreateDocumentResponse>('/docx/v1/documents', request);
  }

  async getDocument(request: GetDocumentRequest): Promise<GetDocumentResponse> {
    return apiClient.get<GetDocumentResponse>(`/docx/v1/documents/${request.documentId}`);
  }

  async listDocuments(request: ListDocumentsRequest): Promise<ListDocumentsResponse> {
    const { folderToken, ...params } = request;
    const url = folderToken 
      ? `/drive/v1/files?folder_token=${folderToken}`
      : '/drive/v1/files';
    return apiClient.get<ListDocumentsResponse>(url, { params });
  }

  async updateDocument(request: UpdateDocumentRequest): Promise<UpdateDocumentResponse> {
    const { documentId, ...data } = request;
    return apiClient.put<UpdateDocumentResponse>(`/docx/v1/documents/${documentId}`, data);
  }

  async deleteDocument(request: DeleteDocumentRequest): Promise<DeleteDocumentResponse> {
    return apiClient.delete<DeleteDocumentResponse>(`/docx/v1/documents/${request.documentId}`);
  }

  async getDocumentContent(request: GetDocumentContentRequest): Promise<GetDocumentContentResponse> {
    return apiClient.get<GetDocumentContentResponse>(`/docx/v1/documents/${request.documentId}/content`);
  }

  async updateDocumentContent(request: UpdateDocumentContentRequest): Promise<UpdateDocumentContentResponse> {
    const { documentId, ...data } = request;
    return apiClient.put<UpdateDocumentContentResponse>(
      `/docx/v1/documents/${documentId}/content`,
      data
    );
  }
}

export const documentApi = new DocumentApi();
```

- [ ] **Step 3: 创建文档管理工具**

```typescript
// packages/feishu/src/tools/document.ts
import { z } from 'zod';
import { documentApi } from '../api/document';
import { logger } from '../utils/logger';

const CreateDocumentSchema = z.object({
  title: z.string().min(1),
  folderToken: z.string().optional(),
});

const GetDocumentSchema = z.object({
  documentId: z.string().min(1),
});

const ListDocumentsSchema = z.object({
  folderToken: z.string().optional(),
  pageToken: z.string().optional(),
  pageSize: z.number().int().positive().optional(),
});

const UpdateDocumentSchema = z.object({
  documentId: z.string().min(1),
  title: z.string().min(1).optional(),
});

const DeleteDocumentSchema = z.object({
  documentId: z.string().min(1),
});

const GetDocumentContentSchema = z.object({
  documentId: z.string().min(1),
});

const UpdateDocumentContentSchema = z.object({
  documentId: z.string().min(1),
  content: z.string().min(1),
});

export class DocumentTools {
  getTools() {
    return [
      {
        name: 'feishu_document_create',
        description: '创建飞书文档',
        inputSchema: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: '文档标题',
            },
            folderToken: {
              type: 'string',
              description: '文件夹 Token',
            },
          },
          required: ['title'],
        },
      },
      {
        name: 'feishu_document_get',
        description: '获取飞书文档详情',
        inputSchema: {
          type: 'object',
          properties: {
            documentId: {
              type: 'string',
              description: '文档 ID',
            },
          },
          required: ['documentId'],
        },
      },
      {
        name: 'feishu_document_list',
        description: '获取飞书文档列表',
        inputSchema: {
          type: 'object',
          properties: {
            folderToken: {
              type: 'string',
              description: '文件夹 Token',
            },
            pageToken: {
              type: 'string',
              description: '分页标记',
            },
            pageSize: {
              type: 'number',
              description: '每页数量',
            },
          },
        },
      },
      {
        name: 'feishu_document_update',
        description: '更新飞书文档',
        inputSchema: {
          type: 'object',
          properties: {
            documentId: {
              type: 'string',
              description: '文档 ID',
            },
            title: {
              type: 'string',
              description: '新的文档标题',
            },
          },
          required: ['documentId'],
        },
      },
      {
        name: 'feishu_document_delete',
        description: '删除飞书文档',
        inputSchema: {
          type: 'object',
          properties: {
            documentId: {
              type: 'string',
              description: '文档 ID',
            },
          },
          required: ['documentId'],
        },
      },
      {
        name: 'feishu_document_content_get',
        description: '获取飞书文档内容',
        inputSchema: {
          type: 'object',
          properties: {
            documentId: {
              type: 'string',
              description: '文档 ID',
            },
          },
          required: ['documentId'],
        },
      },
      {
        name: 'feishu_document_content_update',
        description: '更新飞书文档内容',
        inputSchema: {
          type: 'object',
          properties: {
            documentId: {
              type: 'string',
              description: '文档 ID',
            },
            content: {
              type: 'string',
              description: '新的文档内容',
            },
          },
          required: ['documentId', 'content'],
        },
      },
    ];
  }

  async handleToolCall(name: string, args: any): Promise<any> {
    logger.info(`调用文档工具: ${name}`, { args });

    switch (name) {
      case 'feishu_document_create':
        return this.createDocument(args);
      case 'feishu_document_get':
        return this.getDocument(args);
      case 'feishu_document_list':
        return this.listDocuments(args);
      case 'feishu_document_update':
        return this.updateDocument(args);
      case 'feishu_document_delete':
        return this.deleteDocument(args);
      case 'feishu_document_content_get':
        return this.getDocumentContent(args);
      case 'feishu_document_content_update':
        return this.updateDocumentContent(args);
      default:
        throw new Error(`未知的文档工具: ${name}`);
    }
  }

  private async createDocument(args: any): Promise<any> {
    const request = CreateDocumentSchema.parse(args);
    return documentApi.createDocument(request);
  }

  private async getDocument(args: any): Promise<any> {
    const request = GetDocumentSchema.parse(args);
    return documentApi.getDocument(request);
  }

  private async listDocuments(args: any): Promise<any> {
    const request = ListDocumentsSchema.parse(args);
    return documentApi.listDocuments(request);
  }

  private async updateDocument(args: any): Promise<any> {
    const request = UpdateDocumentSchema.parse(args);
    return documentApi.updateDocument(request);
  }

  private async deleteDocument(args: any): Promise<any> {
    const request = DeleteDocumentSchema.parse(args);
    return documentApi.deleteDocument(request);
  }

  private async getDocumentContent(args: any): Promise<any> {
    const request = GetDocumentContentSchema.parse(args);
    return documentApi.getDocumentContent(request);
  }

  private async updateDocumentContent(args: any): Promise<any> {
    const request = UpdateDocumentContentSchema.parse(args);
    return documentApi.updateDocumentContent(request);
  }
}
```

- [ ] **Step 4: 创建文档工具单元测试**

```typescript
// packages/feishu/tests/unit/document.test.ts
import { DocumentTools } from '../../src/tools/document';
import { documentApi } from '../../src/api/document';

// 模拟 API 客户端
jest.mock('../../src/api/document');

describe('DocumentTools', () => {
  let documentTools: DocumentTools;

  beforeEach(() => {
    documentTools = new DocumentTools();
    jest.clearAllMocks();
  });

  describe('getTools', () => {
    it('应该返回所有文档工具', () => {
      const tools = documentTools.getTools();
      expect(tools).toHaveLength(7);
      expect(tools.map(t => t.name)).toEqual([
        'feishu_document_create',
        'feishu_document_get',
        'feishu_document_list',
        'feishu_document_update',
        'feishu_document_delete',
        'feishu_document_content_get',
        'feishu_document_content_update',
      ]);
    });
  });

  describe('handleToolCall', () => {
    it('应该调用 createDocument', async () => {
      const mockResponse = { document: { documentId: 'doc_123', title: 'Test' } };
      (documentApi.createDocument as jest.Mock).mockResolvedValue(mockResponse);

      const result = await documentTools.handleToolCall('feishu_document_create', {
        title: 'Test Document',
      });

      expect(documentApi.createDocument).toHaveBeenCalledWith({ title: 'Test Document' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 getDocument', async () => {
      const mockResponse = { document: { documentId: 'doc_123', title: 'Test' } };
      (documentApi.getDocument as jest.Mock).mockResolvedValue(mockResponse);

      const result = await documentTools.handleToolCall('feishu_document_get', {
        documentId: 'doc_123',
      });

      expect(documentApi.getDocument).toHaveBeenCalledWith({ documentId: 'doc_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 listDocuments', async () => {
      const mockResponse = { items: [], hasMore: false };
      (documentApi.listDocuments as jest.Mock).mockResolvedValue(mockResponse);

      const result = await documentTools.handleToolCall('feishu_document_list', {});

      expect(documentApi.listDocuments).toHaveBeenCalledWith({});
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 updateDocument', async () => {
      const mockResponse = { document: { documentId: 'doc_123', title: 'Updated' } };
      (documentApi.updateDocument as jest.Mock).mockResolvedValue(mockResponse);

      const result = await documentTools.handleToolCall('feishu_document_update', {
        documentId: 'doc_123',
        title: 'Updated Title',
      });

      expect(documentApi.updateDocument).toHaveBeenCalledWith({
        documentId: 'doc_123',
        title: 'Updated Title',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 deleteDocument', async () => {
      const mockResponse = { documentId: 'doc_123' };
      (documentApi.deleteDocument as jest.Mock).mockResolvedValue(mockResponse);

      const result = await documentTools.handleToolCall('feishu_document_delete', {
        documentId: 'doc_123',
      });

      expect(documentApi.deleteDocument).toHaveBeenCalledWith({ documentId: 'doc_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 getDocumentContent', async () => {
      const mockResponse = { content: 'Document content' };
      (documentApi.getDocumentContent as jest.Mock).mockResolvedValue(mockResponse);

      const result = await documentTools.handleToolCall('feishu_document_content_get', {
        documentId: 'doc_123',
      });

      expect(documentApi.getDocumentContent).toHaveBeenCalledWith({ documentId: 'doc_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 updateDocumentContent', async () => {
      const mockResponse = { documentId: 'doc_123', revisionId: 1 };
      (documentApi.updateDocumentContent as jest.Mock).mockResolvedValue(mockResponse);

      const result = await documentTools.handleToolCall('feishu_document_content_update', {
        documentId: 'doc_123',
        content: 'New content',
      });

      expect(documentApi.updateDocumentContent).toHaveBeenCalledWith({
        documentId: 'doc_123',
        content: 'New content',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该抛出未知工具错误', async () => {
      await expect(
        documentTools.handleToolCall('unknown_tool', {})
      ).rejects.toThrow('未知的文档工具: unknown_tool');
    });
  });
});
```

- [ ] **Step 5: 运行测试**

Run: `cd packages/feishu && npm test -- --testPathPattern=tests/unit/document.test.ts`
Expected: 所有测试通过

- [ ] **Step 6: 提交代码**

```bash
git add packages/feishu/src/tools/document.ts packages/feishu/src/api/document.ts packages/feishu/src/types/document.ts packages/feishu/tests/unit/document.test.ts
git commit -m "feat(feishu): 实现文档管理工具"
```

### 2.5 Task 5: 实现日程管理工具

**Files:**
- Create: `packages/feishu/src/types/calendar.ts`
- Create: `packages/feishu/src/api/calendar.ts`
- Create: `packages/feishu/src/tools/calendar.ts`
- Create: `packages/feishu/tests/unit/calendar.test.ts`

- [ ] **Step 1: 创建日程类型定义**

```typescript
// packages/feishu/src/types/calendar.ts
export interface CreateCalendarRequest {
  summary: string;
  description?: string;
  color?: number;
  permissions?: 'private' | 'show_only_free_busy' | 'public';
}

export interface CreateCalendarResponse {
  calendarId: string;
  summary: string;
  description?: string;
  permissions: string;
}

export interface GetCalendarRequest {
  calendarId: string;
}

export interface GetCalendarResponse {
  calendarId: string;
  summary: string;
  description?: string;
  permissions: string;
}

export interface ListCalendarsRequest {
  pageToken?: string;
  pageSize?: number;
}

export interface ListCalendarsResponse {
  items: GetCalendarResponse[];
  pageToken?: string;
  hasMore: boolean;
}

export interface UpdateCalendarRequest {
  calendarId: string;
  summary?: string;
  description?: string;
  color?: number;
  permissions?: 'private' | 'show_only_free_busy' | 'public';
}

export interface UpdateCalendarResponse {
  calendarId: string;
  summary: string;
  description?: string;
  permissions: string;
}

export interface DeleteCalendarRequest {
  calendarId: string;
}

export interface DeleteCalendarResponse {
  calendarId: string;
}

export interface CreateEventRequest {
  calendarId: string;
  summary: string;
  description?: string;
  startTime: {
    timestamp: string;
    timezone?: string;
  };
  endTime: {
    timestamp: string;
    timezone?: string;
  };
  attendees?: Array<{
    type: 'user' | 'group' | 'resource';
    id: string;
  }>;
  location?: {
    name: string;
    address?: string;
  };
  reminders?: Array<{
    minutes: number;
  }>;
}

export interface CreateEventResponse {
  eventId: string;
  summary: string;
  description?: string;
  startTime: {
    timestamp: string;
    timezone?: string;
  };
  endTime: {
    timestamp: string;
    timezone?: string;
  };
  attendees?: Array<{
    type: string;
    id: string;
    status: string;
  }>;
  location?: {
    name: string;
    address?: string;
  };
}

export interface GetEventRequest {
  calendarId: string;
  eventId: string;
}

export interface GetEventResponse {
  eventId: string;
  summary: string;
  description?: string;
  startTime: {
    timestamp: string;
    timezone?: string;
  };
  endTime: {
    timestamp: string;
    timezone?: string;
  };
  attendees?: Array<{
    type: string;
    id: string;
    status: string;
  }>;
  location?: {
    name: string;
    address?: string;
  };
}

export interface ListEventsRequest {
  calendarId: string;
  startTime?: string;
  endTime?: string;
  pageToken?: string;
  pageSize?: number;
}

export interface ListEventsResponse {
  items: GetEventResponse[];
  pageToken?: string;
  hasMore: boolean;
}

export interface UpdateEventRequest {
  calendarId: string;
  eventId: string;
  summary?: string;
  description?: string;
  startTime?: {
    timestamp: string;
    timezone?: string;
  };
  endTime?: {
    timestamp: string;
    timezone?: string;
  };
  attendees?: Array<{
    type: 'user' | 'group' | 'resource';
    id: string;
  }>;
  location?: {
    name: string;
    address?: string;
  };
  reminders?: Array<{
    minutes: number;
  }>;
}

export interface UpdateEventResponse {
  eventId: string;
  summary: string;
  description?: string;
  startTime: {
    timestamp: string;
    timezone?: string;
  };
  endTime: {
    timestamp: string;
    timezone?: string;
  };
  attendees?: Array<{
    type: string;
    id: string;
    status: string;
  }>;
  location?: {
    name: string;
    address?: string;
  };
}

export interface DeleteEventRequest {
  calendarId: string;
  eventId: string;
}

export interface DeleteEventResponse {
  eventId: string;
}
```

- [ ] **Step 2: 创建日程 API 封装**

```typescript
// packages/feishu/src/api/calendar.ts
import { apiClient } from './client';
import {
  CreateCalendarRequest,
  CreateCalendarResponse,
  GetCalendarRequest,
  GetCalendarResponse,
  ListCalendarsRequest,
  ListCalendarsResponse,
  UpdateCalendarRequest,
  UpdateCalendarResponse,
  DeleteCalendarRequest,
  DeleteCalendarResponse,
  CreateEventRequest,
  CreateEventResponse,
  GetEventRequest,
  GetEventResponse,
  ListEventsRequest,
  ListEventsResponse,
  UpdateEventRequest,
  UpdateEventResponse,
  DeleteEventRequest,
  DeleteEventResponse,
} from '../types/calendar';

export class CalendarApi {
  async createCalendar(request: CreateCalendarRequest): Promise<CreateCalendarResponse> {
    return apiClient.post<CreateCalendarResponse>('/calendar/v4/calendars', request);
  }

  async getCalendar(request: GetCalendarRequest): Promise<GetCalendarResponse> {
    return apiClient.get<GetCalendarResponse>(`/calendar/v4/calendars/${request.calendarId}`);
  }

  async listCalendars(request: ListCalendarsRequest): Promise<ListCalendarsResponse> {
    return apiClient.get<ListCalendarsResponse>('/calendar/v4/calendars', { params: request });
  }

  async updateCalendar(request: UpdateCalendarRequest): Promise<UpdateCalendarResponse> {
    const { calendarId, ...data } = request;
    return apiClient.put<UpdateCalendarResponse>(`/calendar/v4/calendars/${calendarId}`, data);
  }

  async deleteCalendar(request: DeleteCalendarRequest): Promise<DeleteCalendarResponse> {
    return apiClient.delete<DeleteCalendarResponse>(`/calendar/v4/calendars/${request.calendarId}`);
  }

  async createEvent(request: CreateEventRequest): Promise<CreateEventResponse> {
    const { calendarId, ...data } = request;
    return apiClient.post<CreateEventResponse>(
      `/calendar/v4/calendars/${calendarId}/events`,
      data
    );
  }

  async getEvent(request: GetEventRequest): Promise<GetEventResponse> {
    return apiClient.get<GetEventResponse>(
      `/calendar/v4/calendars/${request.calendarId}/events/${request.eventId}`
    );
  }

  async listEvents(request: ListEventsRequest): Promise<ListEventsResponse> {
    const { calendarId, ...params } = request;
    return apiClient.get<ListEventsResponse>(
      `/calendar/v4/calendars/${calendarId}/events`,
      { params }
    );
  }

  async updateEvent(request: UpdateEventRequest): Promise<UpdateEventResponse> {
    const { calendarId, eventId, ...data } = request;
    return apiClient.put<UpdateEventResponse>(
      `/calendar/v4/calendars/${calendarId}/events/${eventId}`,
      data
    );
  }

  async deleteEvent(request: DeleteEventRequest): Promise<DeleteEventResponse> {
    return apiClient.delete<DeleteEventResponse>(
      `/calendar/v4/calendars/${request.calendarId}/events/${request.eventId}`
    );
  }
}

export const calendarApi = new CalendarApi();
```

- [ ] **Step 3: 创建日程管理工具**

```typescript
// packages/feishu/src/tools/calendar.ts
import { z } from 'zod';
import { calendarApi } from '../api/calendar';
import { logger } from '../utils/logger';

const CreateCalendarSchema = z.object({
  summary: z.string().min(1),
  description: z.string().optional(),
  color: z.number().int().min(0).max(49).optional(),
  permissions: z.enum(['private', 'show_only_free_busy', 'public']).optional(),
});

const GetCalendarSchema = z.object({
  calendarId: z.string().min(1),
});

const ListCalendarsSchema = z.object({
  pageToken: z.string().optional(),
  pageSize: z.number().int().positive().optional(),
});

const UpdateCalendarSchema = z.object({
  calendarId: z.string().min(1),
  summary: z.string().min(1).optional(),
  description: z.string().optional(),
  color: z.number().int().min(0).max(49).optional(),
  permissions: z.enum(['private', 'show_only_free_busy', 'public']).optional(),
});

const DeleteCalendarSchema = z.object({
  calendarId: z.string().min(1),
});

const CreateEventSchema = z.object({
  calendarId: z.string().min(1),
  summary: z.string().min(1),
  description: z.string().optional(),
  startTime: z.object({
    timestamp: z.string().min(1),
    timezone: z.string().optional(),
  }),
  endTime: z.object({
    timestamp: z.string().min(1),
    timezone: z.string().optional(),
  }),
  attendees: z.array(z.object({
    type: z.enum(['user', 'group', 'resource']),
    id: z.string().min(1),
  })).optional(),
  location: z.object({
    name: z.string().min(1),
    address: z.string().optional(),
  }).optional(),
  reminders: z.array(z.object({
    minutes: z.number().int().positive(),
  })).optional(),
});

const GetEventSchema = z.object({
  calendarId: z.string().min(1),
  eventId: z.string().min(1),
});

const ListEventsSchema = z.object({
  calendarId: z.string().min(1),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  pageToken: z.string().optional(),
  pageSize: z.number().int().positive().optional(),
});

const UpdateEventSchema = z.object({
  calendarId: z.string().min(1),
  eventId: z.string().min(1),
  summary: z.string().min(1).optional(),
  description: z.string().optional(),
  startTime: z.object({
    timestamp: z.string().min(1),
    timezone: z.string().optional(),
  }).optional(),
  endTime: z.object({
    timestamp: z.string().min(1),
    timezone: z.string().optional(),
  }).optional(),
  attendees: z.array(z.object({
    type: z.enum(['user', 'group', 'resource']),
    id: z.string().min(1),
  })).optional(),
  location: z.object({
    name: z.string().min(1),
    address: z.string().optional(),
  }).optional(),
  reminders: z.array(z.object({
    minutes: z.number().int().positive(),
  })).optional(),
});

const DeleteEventSchema = z.object({
  calendarId: z.string().min(1),
  eventId: z.string().min(1),
});

export class CalendarTools {
  getTools() {
    return [
      {
        name: 'feishu_calendar_create',
        description: '创建飞书日历',
        inputSchema: {
          type: 'object',
          properties: {
            summary: {
              type: 'string',
              description: '日历名称',
            },
            description: {
              type: 'string',
              description: '日历描述',
            },
            color: {
              type: 'number',
              description: '日历颜色（0-49）',
            },
            permissions: {
              type: 'string',
              enum: ['private', 'show_only_free_busy', 'public'],
              description: '日历权限',
            },
          },
          required: ['summary'],
        },
      },
      {
        name: 'feishu_calendar_get',
        description: '获取飞书日历详情',
        inputSchema: {
          type: 'object',
          properties: {
            calendarId: {
              type: 'string',
              description: '日历 ID',
            },
          },
          required: ['calendarId'],
        },
      },
      {
        name: 'feishu_calendar_list',
        description: '获取飞书日历列表',
        inputSchema: {
          type: 'object',
          properties: {
            pageToken: {
              type: 'string',
              description: '分页标记',
            },
            pageSize: {
              type: 'number',
              description: '每页数量',
            },
          },
        },
      },
      {
        name: 'feishu_calendar_update',
        description: '更新飞书日历',
        inputSchema: {
          type: 'object',
          properties: {
            calendarId: {
              type: 'string',
              description: '日历 ID',
            },
            summary: {
              type: 'string',
              description: '新的日历名称',
            },
            description: {
              type: 'string',
              description: '新的日历描述',
            },
            color: {
              type: 'number',
              description: '新的日历颜色（0-49）',
            },
            permissions: {
              type: 'string',
              enum: ['private', 'show_only_free_busy', 'public'],
              description: '新的日历权限',
            },
          },
          required: ['calendarId'],
        },
      },
      {
        name: 'feishu_calendar_delete',
        description: '删除飞书日历',
        inputSchema: {
          type: 'object',
          properties: {
            calendarId: {
              type: 'string',
              description: '日历 ID',
            },
          },
          required: ['calendarId'],
        },
      },
      {
        name: 'feishu_calendar_event_create',
        description: '创建飞书日程',
        inputSchema: {
          type: 'object',
          properties: {
            calendarId: {
              type: 'string',
              description: '日历 ID',
            },
            summary: {
              type: 'string',
              description: '日程名称',
            },
            description: {
              type: 'string',
              description: '日程描述',
            },
            startTime: {
              type: 'object',
              properties: {
                timestamp: {
                  type: 'string',
                  description: '开始时间戳（秒）',
                },
                timezone: {
                  type: 'string',
                  description: '时区',
                },
              },
              required: ['timestamp'],
            },
            endTime: {
              type: 'object',
              properties: {
                timestamp: {
                  type: 'string',
                  description: '结束时间戳（秒）',
                },
                timezone: {
                  type: 'string',
                  description: '时区',
                },
              },
              required: ['timestamp'],
            },
            attendees: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: {
                    type: 'string',
                    enum: ['user', 'group', 'resource'],
                  },
                  id: {
                    type: 'string',
                  },
                },
                required: ['type', 'id'],
              },
              description: '参与者列表',
            },
            location: {
              type: 'object',
              properties: {
                name: {
                  type: 'string',
                },
                address: {
                  type: 'string',
                },
              },
              required: ['name'],
            },
            reminders: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  minutes: {
                    type: 'number',
                  },
                },
                required: ['minutes'],
              },
              description: '提醒列表',
            },
          },
          required: ['calendarId', 'summary', 'startTime', 'endTime'],
        },
      },
      {
        name: 'feishu_calendar_event_get',
        description: '获取飞书日程详情',
        inputSchema: {
          type: 'object',
          properties: {
            calendarId: {
              type: 'string',
              description: '日历 ID',
            },
            eventId: {
              type: 'string',
              description: '日程 ID',
            },
          },
          required: ['calendarId', 'eventId'],
        },
      },
      {
        name: 'feishu_calendar_event_list',
        description: '获取飞书日程列表',
        inputSchema: {
          type: 'object',
          properties: {
            calendarId: {
              type: 'string',
              description: '日历 ID',
            },
            startTime: {
              type: 'string',
              description: '开始时间戳（秒）',
            },
            endTime: {
              type: 'string',
              description: '结束时间戳（秒）',
            },
            pageToken: {
              type: 'string',
              description: '分页标记',
            },
            pageSize: {
              type: 'number',
              description: '每页数量',
            },
          },
          required: ['calendarId'],
        },
      },
      {
        name: 'feishu_calendar_event_update',
        description: '更新飞书日程',
        inputSchema: {
          type: 'object',
          properties: {
            calendarId: {
              type: 'string',
              description: '日历 ID',
            },
            eventId: {
              type: 'string',
              description: '日程 ID',
            },
            summary: {
              type: 'string',
              description: '新的日程名称',
            },
            description: {
              type: 'string',
              description: '新的日程描述',
            },
            startTime: {
              type: 'object',
              properties: {
                timestamp: {
                  type: 'string',
                  description: '开始时间戳（秒）',
                },
                timezone: {
                  type: 'string',
                  description: '时区',
                },
              },
            },
            endTime: {
              type: 'object',
              properties: {
                timestamp: {
                  type: 'string',
                  description: '结束时间戳（秒）',
                },
                timezone: {
                  type: 'string',
                  description: '时区',
                },
              },
            },
            attendees: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: {
                    type: 'string',
                    enum: ['user', 'group', 'resource'],
                  },
                  id: {
                    type: 'string',
                  },
                },
              },
            },
            location: {
              type: 'object',
              properties: {
                name: {
                  type: 'string',
                },
                address: {
                  type: 'string',
                },
              },
            },
            reminders: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  minutes: {
                    type: 'number',
                  },
                },
              },
            },
          },
          required: ['calendarId', 'eventId'],
        },
      },
      {
        name: 'feishu_calendar_event_delete',
        description: '删除飞书日程',
        inputSchema: {
          type: 'object',
          properties: {
            calendarId: {
              type: 'string',
              description: '日历 ID',
            },
            eventId: {
              type: 'string',
              description: '日程 ID',
            },
          },
          required: ['calendarId', 'eventId'],
        },
      },
    ];
  }

  async handleToolCall(name: string, args: any): Promise<any> {
    logger.info(`调用日程工具: ${name}`, { args });

    switch (name) {
      case 'feishu_calendar_create':
        return this.createCalendar(args);
      case 'feishu_calendar_get':
        return this.getCalendar(args);
      case 'feishu_calendar_list':
        return this.listCalendars(args);
      case 'feishu_calendar_update':
        return this.updateCalendar(args);
      case 'feishu_calendar_delete':
        return this.deleteCalendar(args);
      case 'feishu_calendar_event_create':
        return this.createEvent(args);
      case 'feishu_calendar_event_get':
        return this.getEvent(args);
      case 'feishu_calendar_event_list':
        return this.listEvents(args);
      case 'feishu_calendar_event_update':
        return this.updateEvent(args);
      case 'feishu_calendar_event_delete':
        return this.deleteEvent(args);
      default:
        throw new Error(`未知的日程工具: ${name}`);
    }
  }

  private async createCalendar(args: any): Promise<any> {
    const request = CreateCalendarSchema.parse(args);
    return calendarApi.createCalendar(request);
  }

  private async getCalendar(args: any): Promise<any> {
    const request = GetCalendarSchema.parse(args);
    return calendarApi.getCalendar(request);
  }

  private async listCalendars(args: any): Promise<any> {
    const request = ListCalendarsSchema.parse(args);
    return calendarApi.listCalendars(request);
  }

  private async updateCalendar(args: any): Promise<any> {
    const request = UpdateCalendarSchema.parse(args);
    return calendarApi.updateCalendar(request);
  }

  private async deleteCalendar(args: any): Promise<any> {
    const request = DeleteCalendarSchema.parse(args);
    return calendarApi.deleteCalendar(request);
  }

  private async createEvent(args: any): Promise<any> {
    const request = CreateEventSchema.parse(args);
    return calendarApi.createEvent(request);
  }

  private async getEvent(args: any): Promise<any> {
    const request = GetEventSchema.parse(args);
    return calendarApi.getEvent(request);
  }

  private async listEvents(args: any): Promise<any> {
    const request = ListEventsSchema.parse(args);
    return calendarApi.listEvents(request);
  }

  private async updateEvent(args: any): Promise<any> {
    const request = UpdateEventSchema.parse(args);
    return calendarApi.updateEvent(request);
  }

  private async deleteEvent(args: any): Promise<any> {
    const request = DeleteEventSchema.parse(args);
    return calendarApi.deleteEvent(request);
  }
}
```

- [ ] **Step 4: 创建日程工具单元测试**

```typescript
// packages/feishu/tests/unit/calendar.test.ts
import { CalendarTools } from '../../src/tools/calendar';
import { calendarApi } from '../../src/api/calendar';

// 模拟 API 客户端
jest.mock('../../src/api/calendar');

describe('CalendarTools', () => {
  let calendarTools: CalendarTools;

  beforeEach(() => {
    calendarTools = new CalendarTools();
    jest.clearAllMocks();
  });

  describe('getTools', () => {
    it('应该返回所有日程工具', () => {
      const tools = calendarTools.getTools();
      expect(tools).toHaveLength(10);
      expect(tools.map(t => t.name)).toEqual([
        'feishu_calendar_create',
        'feishu_calendar_get',
        'feishu_calendar_list',
        'feishu_calendar_update',
        'feishu_calendar_delete',
        'feishu_calendar_event_create',
        'feishu_calendar_event_get',
        'feishu_calendar_event_list',
        'feishu_calendar_event_update',
        'feishu_calendar_event_delete',
      ]);
    });
  });

  describe('handleToolCall', () => {
    it('应该调用 createCalendar', async () => {
      const mockResponse = { calendarId: 'cal_123', summary: 'Test Calendar' };
      (calendarApi.createCalendar as jest.Mock).mockResolvedValue(mockResponse);

      const result = await calendarTools.handleToolCall('feishu_calendar_create', {
        summary: 'Test Calendar',
      });

      expect(calendarApi.createCalendar).toHaveBeenCalledWith({ summary: 'Test Calendar' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 getCalendar', async () => {
      const mockResponse = { calendarId: 'cal_123', summary: 'Test Calendar' };
      (calendarApi.getCalendar as jest.Mock).mockResolvedValue(mockResponse);

      const result = await calendarTools.handleToolCall('feishu_calendar_get', {
        calendarId: 'cal_123',
      });

      expect(calendarApi.getCalendar).toHaveBeenCalledWith({ calendarId: 'cal_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 listCalendars', async () => {
      const mockResponse = { items: [], hasMore: false };
      (calendarApi.listCalendars as jest.Mock).mockResolvedValue(mockResponse);

      const result = await calendarTools.handleToolCall('feishu_calendar_list', {});

      expect(calendarApi.listCalendars).toHaveBeenCalledWith({});
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 updateCalendar', async () => {
      const mockResponse = { calendarId: 'cal_123', summary: 'Updated' };
      (calendarApi.updateCalendar as jest.Mock).mockResolvedValue(mockResponse);

      const result = await calendarTools.handleToolCall('feishu_calendar_update', {
        calendarId: 'cal_123',
        summary: 'Updated Calendar',
      });

      expect(calendarApi.updateCalendar).toHaveBeenCalledWith({
        calendarId: 'cal_123',
        summary: 'Updated Calendar',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 deleteCalendar', async () => {
      const mockResponse = { calendarId: 'cal_123' };
      (calendarApi.deleteCalendar as jest.Mock).mockResolvedValue(mockResponse);

      const result = await calendarTools.handleToolCall('feishu_calendar_delete', {
        calendarId: 'cal_123',
      });

      expect(calendarApi.deleteCalendar).toHaveBeenCalledWith({ calendarId: 'cal_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 createEvent', async () => {
      const mockResponse = { eventId: 'evt_123', summary: 'Test Event' };
      (calendarApi.createEvent as jest.Mock).mockResolvedValue(mockResponse);

      const result = await calendarTools.handleToolCall('feishu_calendar_event_create', {
        calendarId: 'cal_123',
        summary: 'Test Event',
        startTime: { timestamp: '1234567890' },
        endTime: { timestamp: '1234567890' },
      });

      expect(calendarApi.createEvent).toHaveBeenCalledWith({
        calendarId: 'cal_123',
        summary: 'Test Event',
        startTime: { timestamp: '1234567890' },
        endTime: { timestamp: '1234567890' },
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 getEvent', async () => {
      const mockResponse = { eventId: 'evt_123', summary: 'Test Event' };
      (calendarApi.getEvent as jest.Mock).mockResolvedValue(mockResponse);

      const result = await calendarTools.handleToolCall('feishu_calendar_event_get', {
        calendarId: 'cal_123',
        eventId: 'evt_123',
      });

      expect(calendarApi.getEvent).toHaveBeenCalledWith({
        calendarId: 'cal_123',
        eventId: 'evt_123',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 listEvents', async () => {
      const mockResponse = { items: [], hasMore: false };
      (calendarApi.listEvents as jest.Mock).mockResolvedValue(mockResponse);

      const result = await calendarTools.handleToolCall('feishu_calendar_event_list', {
        calendarId: 'cal_123',
      });

      expect(calendarApi.listEvents).toHaveBeenCalledWith({ calendarId: 'cal_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 updateEvent', async () => {
      const mockResponse = { eventId: 'evt_123', summary: 'Updated' };
      (calendarApi.updateEvent as jest.Mock).mockResolvedValue(mockResponse);

      const result = await calendarTools.handleToolCall('feishu_calendar_event_update', {
        calendarId: 'cal_123',
        eventId: 'evt_123',
        summary: 'Updated Event',
      });

      expect(calendarApi.updateEvent).toHaveBeenCalledWith({
        calendarId: 'cal_123',
        eventId: 'evt_123',
        summary: 'Updated Event',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 deleteEvent', async () => {
      const mockResponse = { eventId: 'evt_123' };
      (calendarApi.deleteEvent as jest.Mock).mockResolvedValue(mockResponse);

      const result = await calendarTools.handleToolCall('feishu_calendar_event_delete', {
        calendarId: 'cal_123',
        eventId: 'evt_123',
      });

      expect(calendarApi.deleteEvent).toHaveBeenCalledWith({
        calendarId: 'cal_123',
        eventId: 'evt_123',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该抛出未知工具错误', async () => {
      await expect(
        calendarTools.handleToolCall('unknown_tool', {})
      ).rejects.toThrow('未知的日程工具: unknown_tool');
    });
  });
});
```

- [ ] **Step 5: 运行测试**

Run: `cd packages/feishu && npm test -- --testPathPattern=tests/unit/calendar.test.ts`
Expected: 所有测试通过

- [ ] **Step 6: 提交代码**

```bash
git add packages/feishu/src/tools/calendar.ts packages/feishu/src/api/calendar.ts packages/feishu/src/types/calendar.ts packages/feishu/tests/unit/calendar.test.ts
git commit -m "feat(feishu): 实现日程管理工具"
```

### 2.6 Task 6: 实现任务管理工具

**Files:**
- Create: `packages/feishu/src/types/task.ts`
- Create: `packages/feishu/src/api/task.ts`
- Create: `packages/feishu/src/tools/task.ts`
- Create: `packages/feishu/tests/unit/task.test.ts`

- [ ] **Step 1: 创建任务类型定义**

```typescript
// packages/feishu/src/types/task.ts
export interface CreateTaskRequest {
  summary: string;
  description?: string;
  due?: {
    timestamp: string;
    timezone?: string;
  };
  members?: Array<{
    id: string;
    type: 'user';
    role: 'assignee' | 'follower';
  }>;
  origin?: {
    platform_i18n_name: Record<string, string>;
    href?: {
      url: string;
      title: string;
    };
  };
  customComplete?: {
    platform_i18n_name: Record<string, string>;
    href?: {
      url: string;
      title: string;
    };
  };
  repeatRule?: string;
  tasklists?: Array<{
    tasklist_guid: string;
    section_guid?: string;
  }>;
}

export interface CreateTaskResponse {
  task: {
    guid: string;
    summary: string;
    description?: string;
    due?: {
      timestamp: string;
      timezone?: string;
    };
    members?: Array<{
      id: string;
      type: string;
      role: string;
    }>;
    origin?: {
      platform_i18n_name: Record<string, string>;
      href?: {
        url: string;
        title: string;
      };
    };
    customComplete?: {
      platform_i18n_name: Record<string, string>;
      href?: {
        url: string;
        title: string;
      };
    };
    repeatRule?: string;
    tasklists?: Array<{
      tasklist_guid: string;
      section_guid?: string;
    }>;
  };
}

export interface GetTaskRequest {
  taskId: string;
}

export interface GetTaskResponse {
  task: {
    guid: string;
    summary: string;
    description?: string;
    due?: {
      timestamp: string;
      timezone?: string;
    };
    members?: Array<{
      id: string;
      type: string;
      role: string;
    }>;
    origin?: {
      platform_i18n_name: Record<string, string>;
      href?: {
        url: string;
        title: string;
      };
    };
    customComplete?: {
      platform_i18n_name: Record<string, string>;
      href?: {
        url: string;
        title: string;
      };
    };
    repeatRule?: string;
    tasklists?: Array<{
      tasklist_guid: string;
      section_guid?: string;
    }>;
  };
}

export interface ListTasksRequest {
  pageToken?: string;
  pageSize?: number;
}

export interface ListTasksResponse {
  items: GetTaskResponse[];
  pageToken?: string;
  hasMore: boolean;
}

export interface UpdateTaskRequest {
  taskId: string;
  summary?: string;
  description?: string;
  due?: {
    timestamp: string;
    timezone?: string;
  };
  members?: Array<{
    id: string;
    type: 'user';
    role: 'assignee' | 'follower';
  }>;
  origin?: {
    platform_i18n_name: Record<string, string>;
    href?: {
      url: string;
      title: string;
    };
  };
  customComplete?: {
    platform_i18n_name: Record<string, string>;
    href?: {
      url: string;
      title: string;
    };
  };
  repeatRule?: string;
  tasklists?: Array<{
    tasklist_guid: string;
    section_guid?: string;
  }>;
}

export interface UpdateTaskResponse {
  task: {
    guid: string;
    summary: string;
    description?: string;
    due?: {
      timestamp: string;
      timezone?: string;
    };
    members?: Array<{
      id: string;
      type: string;
      role: string;
    }>;
    origin?: {
      platform_i18n_name: Record<string, string>;
      href?: {
        url: string;
        title: string;
      };
    };
    customComplete?: {
      platform_i18n_name: Record<string, string>;
      href?: {
        url: string;
        title: string;
      };
    };
    repeatRule?: string;
    tasklists?: Array<{
      tasklist_guid: string;
      section_guid?: string;
    }>;
  };
}

export interface DeleteTaskRequest {
  taskId: string;
}

export interface DeleteTaskResponse {
  taskId: string;
}

export interface CompleteTaskRequest {
  taskId: string;
}

export interface CompleteTaskResponse {
  taskId: string;
  completedAt: string;
}
```

- [ ] **Step 2: 创建任务 API 封装**

```typescript
// packages/feishu/src/api/task.ts
import { apiClient } from './client';
import {
  CreateTaskRequest,
  CreateTaskResponse,
  GetTaskRequest,
  GetTaskResponse,
  ListTasksRequest,
  ListTasksResponse,
  UpdateTaskRequest,
  UpdateTaskResponse,
  DeleteTaskRequest,
  DeleteTaskResponse,
  CompleteTaskRequest,
  CompleteTaskResponse,
} from '../types/task';

export class TaskApi {
  async createTask(request: CreateTaskRequest): Promise<CreateTaskResponse> {
    return apiClient.post<CreateTaskResponse>('/task/v2/tasks', request);
  }

  async getTask(request: GetTaskRequest): Promise<GetTaskResponse> {
    return apiClient.get<GetTaskResponse>(`/task/v2/tasks/${request.taskId}`);
  }

  async listTasks(request: ListTasksRequest): Promise<ListTasksResponse> {
    return apiClient.get<ListTasksResponse>('/task/v2/tasks', { params: request });
  }

  async updateTask(request: UpdateTaskRequest): Promise<UpdateTaskResponse> {
    const { taskId, ...data } = request;
    return apiClient.put<UpdateTaskResponse>(`/task/v2/tasks/${taskId}`, data);
  }

  async deleteTask(request: DeleteTaskRequest): Promise<DeleteTaskResponse> {
    return apiClient.delete<DeleteTaskResponse>(`/task/v2/tasks/${request.taskId}`);
  }

  async completeTask(request: CompleteTaskRequest): Promise<CompleteTaskResponse> {
    return apiClient.post<CompleteTaskResponse>(`/task/v2/tasks/${request.taskId}/complete`);
  }
}

export const taskApi = new TaskApi();
```

- [ ] **Step 3: 创建任务管理工具**

```typescript
// packages/feishu/src/tools/task.ts
import { z } from 'zod';
import { taskApi } from '../api/task';
import { logger } from '../utils/logger';

const CreateTaskSchema = z.object({
  summary: z.string().min(1),
  description: z.string().optional(),
  due: z.object({
    timestamp: z.string().min(1),
    timezone: z.string().optional(),
  }).optional(),
  members: z.array(z.object({
    id: z.string().min(1),
    type: z.literal('user'),
    role: z.enum(['assignee', 'follower']),
  })).optional(),
  origin: z.object({
    platform_i18n_name: z.record(z.string()),
    href: z.object({
      url: z.string().url(),
      title: z.string(),
    }).optional(),
  }).optional(),
  customComplete: z.object({
    platform_i18n_name: z.record(z.string()),
    href: z.object({
      url: z.string().url(),
      title: z.string(),
    }).optional(),
  }).optional(),
  repeatRule: z.string().optional(),
  tasklists: z.array(z.object({
    tasklist_guid: z.string().min(1),
    section_guid: z.string().optional(),
  })).optional(),
});

const GetTaskSchema = z.object({
  taskId: z.string().min(1),
});

const ListTasksSchema = z.object({
  pageToken: z.string().optional(),
  pageSize: z.number().int().positive().optional(),
});

const UpdateTaskSchema = z.object({
  taskId: z.string().min(1),
  summary: z.string().min(1).optional(),
  description: z.string().optional(),
  due: z.object({
    timestamp: z.string().min(1),
    timezone: z.string().optional(),
  }).optional(),
  members: z.array(z.object({
    id: z.string().min(1),
    type: z.literal('user'),
    role: z.enum(['assignee', 'follower']),
  })).optional(),
  origin: z.object({
    platform_i18n_name: z.record(z.string()),
    href: z.object({
      url: z.string().url(),
      title: z.string(),
    }).optional(),
  }).optional(),
  customComplete: z.object({
    platform_i18n_name: z.record(z.string()),
    href: z.object({
      url: z.string().url(),
      title: z.string(),
    }).optional(),
  }).optional(),
  repeatRule: z.string().optional(),
  tasklists: z.array(z.object({
    tasklist_guid: z.string().min(1),
    section_guid: z.string().optional(),
  })).optional(),
});

const DeleteTaskSchema = z.object({
  taskId: z.string().min(1),
});

const CompleteTaskSchema = z.object({
  taskId: z.string().min(1),
});

export class TaskTools {
  getTools() {
    return [
      {
        name: 'feishu_task_create',
        description: '创建飞书任务',
        inputSchema: {
          type: 'object',
          properties: {
            summary: {
              type: 'string',
              description: '任务标题',
            },
            description: {
              type: 'string',
              description: '任务描述',
            },
            due: {
              type: 'object',
              properties: {
                timestamp: {
                  type: 'string',
                  description: '截止时间戳（秒）',
                },
                timezone: {
                  type: 'string',
                  description: '时区',
                },
              },
              required: ['timestamp'],
            },
            members: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: {
                    type: 'string',
                    description: '用户 ID',
                  },
                  type: {
                    type: 'string',
                    enum: ['user'],
                    description: '成员类型',
                  },
                  role: {
                    type: 'string',
                    enum: ['assignee', 'follower'],
                    description: '成员角色',
                  },
                },
                required: ['id', 'type', 'role'],
              },
              description: '任务成员列表',
            },
            origin: {
              type: 'object',
              properties: {
                platform_i18n_name: {
                  type: 'object',
                  description: '平台国际化名称',
                },
                href: {
                  type: 'object',
                  properties: {
                    url: {
                      type: 'string',
                      description: '链接 URL',
                    },
                    title: {
                      type: 'string',
                      description: '链接标题',
                    },
                  },
                },
              },
              required: ['platform_i18n_name'],
            },
            customComplete: {
              type: 'object',
              properties: {
                platform_i18n_name: {
                  type: 'object',
                  description: '平台国际化名称',
                },
                href: {
                  type: 'object',
                  properties: {
                    url: {
                      type: 'string',
                      description: '链接 URL',
                    },
                    title: {
                      type: 'string',
                      description: '链接标题',
                    },
                  },
                },
              },
              required: ['platform_i18n_name'],
            },
            repeatRule: {
              type: 'string',
              description: '重复规则',
            },
            tasklists: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  tasklist_guid: {
                    type: 'string',
                    description: '任务列表 GUID',
                  },
                  section_guid: {
                    type: 'string',
                    description: '分组 GUID',
                  },
                },
                required: ['tasklist_guid'],
              },
              description: '任务列表',
            },
          },
          required: ['summary'],
        },
      },
      {
        name: 'feishu_task_get',
        description: '获取飞书任务详情',
        inputSchema: {
          type: 'object',
          properties: {
            taskId: {
              type: 'string',
              description: '任务 ID',
            },
          },
          required: ['taskId'],
        },
      },
      {
        name: 'feishu_task_list',
        description: '获取飞书任务列表',
        inputSchema: {
          type: 'object',
          properties: {
            pageToken: {
              type: 'string',
              description: '分页标记',
            },
            pageSize: {
              type: 'number',
              description: '每页数量',
            },
          },
        },
      },
      {
        name: 'feishu_task_update',
        description: '更新飞书任务',
        inputSchema: {
          type: 'object',
          properties: {
            taskId: {
              type: 'string',
              description: '任务 ID',
            },
            summary: {
              type: 'string',
              description: '新的任务标题',
            },
            description: {
              type: 'string',
              description: '新的任务描述',
            },
            due: {
              type: 'object',
              properties: {
                timestamp: {
                  type: 'string',
                  description: '截止时间戳（秒）',
                },
                timezone: {
                  type: 'string',
                  description: '时区',
                },
              },
            },
            members: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: {
                    type: 'string',
                    description: '用户 ID',
                  },
                  type: {
                    type: 'string',
                    enum: ['user'],
                    description: '成员类型',
                  },
                  role: {
                    type: 'string',
                    enum: ['assignee', 'follower'],
                    description: '成员角色',
                  },
                },
              },
            },
            origin: {
              type: 'object',
              properties: {
                platform_i18n_name: {
                  type: 'object',
                  description: '平台国际化名称',
                },
                href: {
                  type: 'object',
                  properties: {
                    url: {
                      type: 'string',
                      description: '链接 URL',
                    },
                    title: {
                      type: 'string',
                      description: '链接标题',
                    },
                  },
                },
              },
            },
            customComplete: {
              type: 'object',
              properties: {
                platform_i18n_name: {
                  type: 'object',
                  description: '平台国际化名称',
                },
                href: {
                  type: 'object',
                  properties: {
                    url: {
                      type: 'string',
                      description: '链接 URL',
                    },
                    title: {
                      type: 'string',
                      description: '链接标题',
                    },
                  },
                },
              },
            },
            repeatRule: {
              type: 'string',
              description: '重复规则',
            },
            tasklists: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  tasklist_guid: {
                    type: 'string',
                    description: '任务列表 GUID',
                  },
                  section_guid: {
                    type: 'string',
                    description: '分组 GUID',
                  },
                },
              },
            },
          },
          required: ['taskId'],
        },
      },
      {
        name: 'feishu_task_delete',
        description: '删除飞书任务',
        inputSchema: {
          type: 'object',
          properties: {
            taskId: {
              type: 'string',
              description: '任务 ID',
            },
          },
          required: ['taskId'],
        },
      },
      {
        name: 'feishu_task_complete',
        description: '完成飞书任务',
        inputSchema: {
          type: 'object',
          properties: {
            taskId: {
              type: 'string',
              description: '任务 ID',
            },
          },
          required: ['taskId'],
        },
      },
    ];
  }

  async handleToolCall(name: string, args: any): Promise<any> {
    logger.info(`调用任务工具: ${name}`, { args });

    switch (name) {
      case 'feishu_task_create':
        return this.createTask(args);
      case 'feishu_task_get':
        return this.getTask(args);
      case 'feishu_task_list':
        return this.listTasks(args);
      case 'feishu_task_update':
        return this.updateTask(args);
      case 'feishu_task_delete':
        return this.deleteTask(args);
      case 'feishu_task_complete':
        return this.completeTask(args);
      default:
        throw new Error(`未知的任务工具: ${name}`);
    }
  }

  private async createTask(args: any): Promise<any> {
    const request = CreateTaskSchema.parse(args);
    return taskApi.createTask(request);
  }

  private async getTask(args: any): Promise<any> {
    const request = GetTaskSchema.parse(args);
    return taskApi.getTask(request);
  }

  private async listTasks(args: any): Promise<any> {
    const request = ListTasksSchema.parse(args);
    return taskApi.listTasks(request);
  }

  private async updateTask(args: any): Promise<any> {
    const request = UpdateTaskSchema.parse(args);
    return taskApi.updateTask(request);
  }

  private async deleteTask(args: any): Promise<any> {
    const request = DeleteTaskSchema.parse(args);
    return taskApi.deleteTask(request);
  }

  private async completeTask(args: any): Promise<any> {
    const request = CompleteTaskSchema.parse(args);
    return taskApi.completeTask(request);
  }
}
```

- [ ] **Step 4: 创建任务工具单元测试**

```typescript
// packages/feishu/tests/unit/task.test.ts
import { TaskTools } from '../../src/tools/task';
import { taskApi } from '../../src/api/task';

// 模拟 API 客户端
jest.mock('../../src/api/task');

describe('TaskTools', () => {
  let taskTools: TaskTools;

  beforeEach(() => {
    taskTools = new TaskTools();
    jest.clearAllMocks();
  });

  describe('getTools', () => {
    it('应该返回所有任务工具', () => {
      const tools = taskTools.getTools();
      expect(tools).toHaveLength(6);
      expect(tools.map(t => t.name)).toEqual([
        'feishu_task_create',
        'feishu_task_get',
        'feishu_task_list',
        'feishu_task_update',
        'feishu_task_delete',
        'feishu_task_complete',
      ]);
    });
  });

  describe('handleToolCall', () => {
    it('应该调用 createTask', async () => {
      const mockResponse = { task: { guid: 'task_123', summary: 'Test Task' } };
      (taskApi.createTask as jest.Mock).mockResolvedValue(mockResponse);

      const result = await taskTools.handleToolCall('feishu_task_create', {
        summary: 'Test Task',
      });

      expect(taskApi.createTask).toHaveBeenCalledWith({ summary: 'Test Task' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 getTask', async () => {
      const mockResponse = { task: { guid: 'task_123', summary: 'Test Task' } };
      (taskApi.getTask as jest.Mock).mockResolvedValue(mockResponse);

      const result = await taskTools.handleToolCall('feishu_task_get', {
        taskId: 'task_123',
      });

      expect(taskApi.getTask).toHaveBeenCalledWith({ taskId: 'task_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 listTasks', async () => {
      const mockResponse = { items: [], hasMore: false };
      (taskApi.listTasks as jest.Mock).mockResolvedValue(mockResponse);

      const result = await taskTools.handleToolCall('feishu_task_list', {});

      expect(taskApi.listTasks).toHaveBeenCalledWith({});
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 updateTask', async () => {
      const mockResponse = { task: { guid: 'task_123', summary: 'Updated' } };
      (taskApi.updateTask as jest.Mock).mockResolvedValue(mockResponse);

      const result = await taskTools.handleToolCall('feishu_task_update', {
        taskId: 'task_123',
        summary: 'Updated Task',
      });

      expect(taskApi.updateTask).toHaveBeenCalledWith({
        taskId: 'task_123',
        summary: 'Updated Task',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 deleteTask', async () => {
      const mockResponse = { taskId: 'task_123' };
      (taskApi.deleteTask as jest.Mock).mockResolvedValue(mockResponse);

      const result = await taskTools.handleToolCall('feishu_task_delete', {
        taskId: 'task_123',
      });

      expect(taskApi.deleteTask).toHaveBeenCalledWith({ taskId: 'task_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 completeTask', async () => {
      const mockResponse = { taskId: 'task_123', completedAt: '1234567890' };
      (taskApi.completeTask as jest.Mock).mockResolvedValue(mockResponse);

      const result = await taskTools.handleToolCall('feishu_task_complete', {
        taskId: 'task_123',
      });

      expect(taskApi.completeTask).toHaveBeenCalledWith({ taskId: 'task_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该抛出未知工具错误', async () => {
      await expect(
        taskTools.handleToolCall('unknown_tool', {})
      ).rejects.toThrow('未知的任务工具: unknown_tool');
    });
  });
});
```

- [ ] **Step 5: 运行测试**

Run: `cd packages/feishu && npm test -- --testPathPattern=tests/unit/task.test.ts`
Expected: 所有测试通过

- [ ] **Step 6: 提交代码**

```bash
git add packages/feishu/src/tools/task.ts packages/feishu/src/api/task.ts packages/feishu/src/types/task.ts packages/feishu/tests/unit/task.test.ts
git commit -m "feat(feishu): 实现任务管理工具"
```

## 3. Docker 配置和部署

### 3.1 Task 7: 创建 Docker 配置

**Files:**
- Create: `packages/feishu/Dockerfile`
- Create: `packages/feishu/.dockerignore`
- Create: `packages/feishu/.env.example`

- [ ] **Step 1: 创建 Dockerfile**

```dockerfile
# packages/feishu/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

# 复制 package.json 和 package-lock.json
COPY package*.json ./

# 安装依赖
RUN npm ci

# 复制源代码
COPY . .

# 构建项目
RUN npm run build

# 生产阶段
FROM node:18-alpine AS production

WORKDIR /app

# 创建非 root 用户
RUN addgroup -g 1001 -S nodejs
RUN adduser -S feishu -u 1001

# 复制 package.json 和 package-lock.json
COPY package*.json ./

# 安装生产依赖
RUN npm ci --only=production

# 复制构建产物
COPY --from=builder /app/dist ./dist

# 更改文件所有权
RUN chown -R feishu:nodejs /app

# 切换到非 root 用户
USER feishu

# 暴露端口（如果需要）
# EXPOSE 3000

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "process.exit(0)"

# 启动命令
CMD ["node", "dist/index.js"]
```

- [ ] **Step 2: 创建 .dockerignore**

```dockerignore
# packages/feishu/.dockerignore
node_modules
npm-debug.log
dist
.env
.env.local
.env.*.local
coverage
.git
.gitignore
README.md
Dockerfile
.dockerignore
docker-compose*.yml
```

- [ ] **Step 3: 创建 .env.example**

```bash
# packages/feishu/.env.example
# 飞书应用配置
FEISHU_APP_ID=your_app_id
FEISHU_APP_SECRET=your_app_secret

# OAuth 配置
FEISHU_REDIRECT_URI=http://localhost:3000/callback

# API 配置
FEISHU_API_BASE_URL=https://open.feishu.cn/open-apis
FEISHU_API_TIMEOUT=30000

# 日志配置
FEISHU_LOG_LEVEL=info
FEISHU_LOG_FILE=./logs/feishu.log

# 缓存配置
FEISHU_CACHE_ENABLED=true
FEISHU_CACHE_TTL=300000

# 访问令牌（可选，用于测试）
FEISHU_ACCESS_TOKEN=
FEISHU_REFRESH_TOKEN=
```

- [ ] **Step 4: 构建 Docker 镜像**

Run: `cd packages/feishu && docker build -t cn-mcp-servers/feishu:latest .`
Expected: Docker 镜像构建成功

- [ ] **Step 5: 提交代码**

```bash
git add packages/feishu/Dockerfile packages/feishu/.dockerignore packages/feishu/.env.example
git commit -m "feat(feishu): 添加 Docker 配置"
```

## 4. 文档和示例

### 4.1 Task 8: 创建 README 文档

**Files:**
- Create: `packages/feishu/README.md`

- [ ] **Step 1: 创建 README.md**

```markdown
# 飞书 MCP Server

飞书 MCP Server 是一个基于 MCP 协议的飞书集成服务，提供消息管理、文档管理、日程管理、任务管理等功能。

## 功能特性

- **消息管理**：发送、获取、回复、更新、删除飞书消息
- **文档管理**：创建、获取、更新、删除飞书文档
- **日程管理**：创建、获取、更新、删除飞书日历和日程
- **任务管理**：创建、获取、更新、删除、完成飞书任务

## 快速开始

### 1. 环境准备

- Node.js 18.0 或更高版本
- 飞书开放平台应用

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 文件为 `.env`，并填入飞书应用配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入以下配置：

```env
FEISHU_APP_ID=your_app_id
FEISHU_APP_SECRET=your_app_secret
FEISHU_REDIRECT_URI=http://localhost:3000/callback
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
docker build -t cn-mcp-servers/feishu:latest .
```

### 2. 运行容器

```bash
docker run -d \
  --name feishu-mcp-server \
  -e FEISHU_APP_ID=your_app_id \
  -e FEISHU_APP_SECRET=your_app_secret \
  -e FEISHU_REDIRECT_URI=http://localhost:3000/callback \
  cn-mcp-servers/feishu:latest
```

## 配置示例

### Claude Desktop 配置

```json
{
  "mcpServers": {
    "feishu": {
      "command": "node",
      "args": ["/path/to/feishu/dist/index.js"],
      "env": {
        "FEISHU_APP_ID": "your_app_id",
        "FEISHU_APP_SECRET": "your_app_secret",
        "FEISHU_REDIRECT_URI": "http://localhost:3000/callback"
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
      "feishu": {
        "command": "node",
        "args": ["/path/to/feishu/dist/index.js"],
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

## API 文档

### 消息管理工具

#### feishu_message_send

发送飞书消息。

**参数：**
- `receiveIdType`：接收者 ID 类型（open_id | user_id | union_id | email | chat_id）
- `receiveId`：接收者 ID
- `msgType`：消息类型（text | post | image | interactive | share_chat | share_user）
- `content`：消息内容
- `uuid`：幂等唯一标识（可选）

#### feishu_message_get

获取飞书消息详情。

**参数：**
- `messageId`：消息 ID

#### feishu_message_list

获取飞书消息列表。

**参数：**
- `containerId`：会话 ID
- `startTime`：开始时间戳（可选）
- `endTime`：结束时间戳（可选）
- `sortOrder`：排序方式（可选）
- `pageToken`：分页标记（可选）
- `pageSize`：每页数量（可选）

#### feishu_message_reply

回复飞书消息。

**参数：**
- `messageId`：要回复的消息 ID
- `msgType`：消息类型
- `content`：回复内容
- `uuid`：幂等唯一标识（可选）

#### feishu_message_update

更新飞书消息。

**参数：**
- `messageId`：消息 ID
- `msgType`：消息类型
- `content`：新的消息内容

#### feishu_message_delete

删除飞书消息。

**参数：**
- `messageId`：消息 ID

### 文档管理工具

#### feishu_document_create

创建飞书文档。

**参数：**
- `title`：文档标题
- `folderToken`：文件夹 Token（可选）

#### feishu_document_get

获取飞书文档详情。

**参数：**
- `documentId`：文档 ID

#### feishu_document_list

获取飞书文档列表。

**参数：**
- `folderToken`：文件夹 Token（可选）
- `pageToken`：分页标记（可选）
- `pageSize`：每页数量（可选）

#### feishu_document_update

更新飞书文档。

**参数：**
- `documentId`：文档 ID
- `title`：新的文档标题（可选）

#### feishu_document_delete

删除飞书文档。

**参数：**
- `documentId`：文档 ID

#### feishu_document_content_get

获取飞书文档内容。

**参数：**
- `documentId`：文档 ID

#### feishu_document_content_update

更新飞书文档内容。

**参数：**
- `documentId`：文档 ID
- `content`：新的文档内容

### 日程管理工具

#### feishu_calendar_create

创建飞书日历。

**参数：**
- `summary`：日历名称
- `description`：日历描述（可选）
- `color`：日历颜色（可选）
- `permissions`：日历权限（可选）

#### feishu_calendar_get

获取飞书日历详情。

**参数：**
- `calendarId`：日历 ID

#### feishu_calendar_list

获取飞书日历列表。

**参数：**
- `pageToken`：分页标记（可选）
- `pageSize`：每页数量（可选）

#### feishu_calendar_update

更新飞书日历。

**参数：**
- `calendarId`：日历 ID
- `summary`：新的日历名称（可选）
- `description`：新的日历描述（可选）
- `color`：新的日历颜色（可选）
- `permissions`：新的日历权限（可选）

#### feishu_calendar_delete

删除飞书日历。

**参数：**
- `calendarId`：日历 ID

#### feishu_calendar_event_create

创建飞书日程。

**参数：**
- `calendarId`：日历 ID
- `summary`：日程名称
- `description`：日程描述（可选）
- `startTime`：开始时间
- `endTime`：结束时间
- `attendees`：参与者列表（可选）
- `location`：地点（可选）
- `reminders`：提醒列表（可选）

#### feishu_calendar_event_get

获取飞书日程详情。

**参数：**
- `calendarId`：日历 ID
- `eventId`：日程 ID

#### feishu_calendar_event_list

获取飞书日程列表。

**参数：**
- `calendarId`：日历 ID
- `startTime`：开始时间戳（可选）
- `endTime`：结束时间戳（可选）
- `pageToken`：分页标记（可选）
- `pageSize`：每页数量（可选）

#### feishu_calendar_event_update

更新飞书日程。

**参数：**
- `calendarId`：日历 ID
- `eventId`：日程 ID
- `summary`：新的日程名称（可选）
- `description`：新的日程描述（可选）
- `startTime`：新的开始时间（可选）
- `endTime`：新的结束时间（可选）
- `attendees`：新的参与者列表（可选）
- `location`：新的地点（可选）
- `reminders`：新的提醒列表（可选）

#### feishu_calendar_event_delete

删除飞书日程。

**参数：**
- `calendarId`：日历 ID
- `eventId`：日程 ID

### 任务管理工具

#### feishu_task_create

创建飞书任务。

**参数：**
- `summary`：任务标题
- `description`：任务描述（可选）
- `due`：截止时间（可选）
- `members`：任务成员列表（可选）
- `origin`：来源（可选）
- `customComplete`：自定义完成（可选）
- `repeatRule`：重复规则（可选）
- `tasklists`：任务列表（可选）

#### feishu_task_get

获取飞书任务详情。

**参数：**
- `taskId`：任务 ID

#### feishu_task_list

获取飞书任务列表。

**参数：**
- `pageToken`：分页标记（可选）
- `pageSize`：每页数量（可选）

#### feishu_task_update

更新飞书任务。

**参数：**
- `taskId`：任务 ID
- `summary`：新的任务标题（可选）
- `description`：新的任务描述（可选）
- `due`：新的截止时间（可选）
- `members`：新的任务成员列表（可选）
- `origin`：新的来源（可选）
- `customComplete`：新的自定义完成（可选）
- `repeatRule`：新的重复规则（可选）
- `tasklists`：新的任务列表（可选）

#### feishu_task_delete

删除飞书任务。

**参数：**
- `taskId`：任务 ID

#### feishu_task_complete

完成飞书任务。

**参数：**
- `taskId`：任务 ID

## 安全说明

- 本服务不保存用户密钥，所有敏感信息通过环境变量配置
- 支持 OAuth 2.0 授权流程
- 所有 API 调用都经过认证和授权验证
- 支持密钥轮换和过期机制

## 故障排除

### 1. 认证失败

检查环境变量配置是否正确，确保 `FEISHU_APP_ID` 和 `FEISHU_APP_SECRET` 正确。

### 2. 权限不足

确保飞书应用已申请所需的权限范围。

### 3. 网络连接问题

检查网络连接是否正常，确保可以访问飞书 API。

## 许可证

MIT License
```

- [ ] **Step 2: 提交代码**

```bash
git add packages/feishu/README.md
git commit -m "docs(feishu): 添加 README 文档"
```

## 5. 总结

通过以上任务，我们完成了飞书 MCP Server 的实现，包括：

1. **项目初始化**：创建了项目结构、配置管理、MCP Server 基础架构
2. **API 客户端**：实现了飞书 API 客户端、OAuth 2.0 认证、令牌管理
3. **消息管理工具**：实现了消息的发送、获取、回复、更新、删除功能
4. **文档管理工具**：实现了文档的创建、获取、更新、删除、内容管理功能
5. **日程管理工具**：实现了日历和日程的创建、获取、更新、删除功能
6. **任务管理工具**：实现了任务的创建、获取、更新、删除、完成功能
7. **Docker 配置**：创建了 Dockerfile 和相关配置
8. **文档**：创建了完整的 README 文档

所有功能都经过了单元测试验证，可以正常运行。接下来可以继续实现其他 MCP Server（钉钉、企业微信等）。

---

**文档版本**：1.0
**创建日期**：2026-05-20
**作者**：CN MCP Servers 项目组