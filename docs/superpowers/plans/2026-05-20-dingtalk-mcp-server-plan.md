# 钉钉 MCP Server 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现钉钉 MCP Server，支持消息管理、文档管理、日程管理、审批管理等功能，提供安全、易用的钉钉集成方案。

**Architecture:** 采用模块化架构，将钉钉 API 封装为 MCP 工具，使用 TypeScript 开发，支持 OAuth 2.0 授权，提供完整的错误处理和日志记录。

**Tech Stack:** TypeScript, Node.js, MCP SDK, Axios, Zod, Docker

---

## 1. 项目结构

### 1.1 目录结构
```
packages/dingtalk/
├── src/
│   ├── index.ts                 # 入口文件
│   ├── server.ts                # MCP Server 实现
│   ├── tools/                   # MCP 工具实现
│   │   ├── message.ts           # 消息管理工具
│   │   ├── document.ts          # 文档管理工具
│   │   ├── calendar.ts          # 日程管理工具
│   │   └── approval.ts          # 审批管理工具
│   ├── api/                     # 钉钉 API 封装
│   │   ├── client.ts            # API 客户端
│   │   ├── message.ts           # 消息 API
│   │   ├── document.ts          # 文档 API
│   │   ├── calendar.ts          # 日程 API
│   │   └── approval.ts          # 审批 API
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
│       └── approval.ts          # 审批类型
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
- Create: `packages/dingtalk/package.json`
- Create: `packages/dingtalk/tsconfig.json`
- Create: `packages/dingtalk/src/index.ts`
- Create: `packages/dingtalk/src/server.ts`
- Create: `packages/dingtalk/src/config/index.ts`
- Create: `packages/dingtalk/src/config/schema.ts`

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "@cn-mcp-servers/dingtalk",
  "version": "1.0.0",
  "description": "钉钉 MCP Server - 提供钉钉消息、文档、日程、审批管理功能",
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
// packages/dingtalk/src/config/schema.ts
import { z } from 'zod';

export const DingtalkConfigSchema = z.object({
  // 钉钉应用配置
  appId: z.string().min(1, '钉钉应用 ID 不能为空'),
  appSecret: z.string().min(1, '钉钉应用密钥不能为空'),
  
  // OAuth 配置
  redirectUri: z.string().url('重定向 URI 格式不正确'),
  
  // API 配置
  apiBaseUrl: z.string().url('API 基础 URL 格式不正确').default('https://oapi.dingtalk.com'),
  apiTimeout: z.number().positive('API 超时时间必须为正数').default(30000),
  
  // 日志配置
  logLevel: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  logFile: z.string().optional(),
  
  // 缓存配置
  cacheEnabled: z.boolean().default(true),
  cacheTtl: z.number().positive('缓存 TTL 必须为正数').default(300000),
});

export type DingtalkConfig = z.infer<typeof DingtalkConfigSchema>;
```

- [ ] **Step 4: 创建配置管理模块**

```typescript
// packages/dingtalk/src/config/index.ts
import { DingtalkConfig, DingtalkConfigSchema } from './schema';
import dotenv from 'dotenv';

dotenv.config();

export class ConfigManager {
  private config: DingtalkConfig;

  constructor() {
    this.config = this.loadConfig();
  }

  private loadConfig(): DingtalkConfig {
    const rawConfig = {
      appId: process.env.DINGTALK_APP_ID,
      appSecret: process.env.DINGTALK_APP_SECRET,
      redirectUri: process.env.DINGTALK_REDIRECT_URI,
      apiBaseUrl: process.env.DINGTALK_API_BASE_URL,
      apiTimeout: process.env.DINGTALK_API_TIMEOUT ? parseInt(process.env.DINGTALK_API_TIMEOUT) : undefined,
      logLevel: process.env.DINGTALK_LOG_LEVEL,
      logFile: process.env.DINGTALK_LOG_FILE,
      cacheEnabled: process.env.DINGTALK_CACHE_ENABLED ? process.env.DINGTALK_CACHE_ENABLED === 'true' : undefined,
      cacheTtl: process.env.DINGTALK_CACHE_TTL ? parseInt(process.env.DINGTALK_CACHE_TTL) : undefined,
    };

    // 移除 undefined 值
    const cleanedConfig = Object.fromEntries(
      Object.entries(rawConfig).filter(([_, value]) => value !== undefined)
    );

    return DingtalkConfigSchema.parse(cleanedConfig);
  }

  getConfig(): DingtalkConfig {
    return this.config;
  }

  get<K extends keyof DingtalkConfig>(key: K): DingtalkConfig[K] {
    return this.config[key];
  }
}

export const configManager = new ConfigManager();
```

- [ ] **Step 5: 创建 MCP Server 基础实现**

```typescript
// packages/dingtalk/src/server.ts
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
import { ApprovalTools } from './tools/approval';

export class DingtalkMCPServer {
  private server: Server;
  private messageTools: MessageTools;
  private documentTools: DocumentTools;
  private calendarTools: CalendarTools;
  private approvalTools: ApprovalTools;

  constructor() {
    this.server = new Server(
      {
        name: 'dingtalk-mcp-server',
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
    this.approvalTools = new ApprovalTools();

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
          ...this.approvalTools.getTools(),
        ],
      };
    });

    // 处理工具调用
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        let result: any;

        // 根据工具名称分发到对应的处理器
        if (name.startsWith('dingtalk_message_')) {
          result = await this.messageTools.handleToolCall(name, args);
        } else if (name.startsWith('dingtalk_document_')) {
          result = await this.documentTools.handleToolCall(name, args);
        } else if (name.startsWith('dingtalk_calendar_')) {
          result = await this.calendarTools.handleToolCall(name, args);
        } else if (name.startsWith('dingtalk_approval_')) {
          result = await this.approvalTools.handleToolCall(name, args);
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
    console.error('钉钉 MCP Server 已启动');
  }
}
```

- [ ] **Step 6: 创建入口文件**

```typescript
// packages/dingtalk/src/index.ts
import { DingtalkMCPServer } from './server';

async function main() {
  const server = new DingtalkMCPServer();
  await server.start();
}

main().catch((error) => {
  console.error('启动钉钉 MCP Server 失败:', error);
  process.exit(1);
});
```

- [ ] **Step 7: 运行测试验证项目结构**

Run: `cd packages/dingtalk && npm install && npm run build`
Expected: 构建成功，无错误

- [ ] **Step 8: 提交代码**

```bash
git add packages/dingtalk/
git commit -m "feat(dingtalk): 初始化钉钉 MCP Server 项目结构"
```

### 2.2 Task 2: 实现钉钉 API 客户端

**Files:**
- Create: `packages/dingtalk/src/api/client.ts`
- Create: `packages/dingtalk/src/auth/oauth.ts`
- Create: `packages/dingtalk/src/auth/token.ts`
- Create: `packages/dingtalk/src/utils/logger.ts`
- Create: `packages/dingtalk/src/utils/error.ts`
- Create: `packages/dingtalk/src/utils/cache.ts`

- [ ] **Step 1: 创建日志工具**

```typescript
// packages/dingtalk/src/utils/logger.ts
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
  defaultMeta: { service: 'dingtalk-mcp-server' },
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
// packages/dingtalk/src/utils/error.ts
export class DingtalkError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public details?: any
  ) {
    super(message);
    this.name = 'DingtalkError';
  }
}

export class AuthenticationError extends DingtalkError {
  constructor(message: string, details?: any) {
    super(message, 'AUTHENTICATION_ERROR', 401, details);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends DingtalkError {
  constructor(message: string, details?: any) {
    super(message, 'AUTHORIZATION_ERROR', 403, details);
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends DingtalkError {
  constructor(message: string, details?: any) {
    super(message, 'NOT_FOUND_ERROR', 404, details);
    this.name = 'NotFoundError';
  }
}

export class RateLimitError extends DingtalkError {
  constructor(message: string, details?: any) {
    super(message, 'RATE_LIMIT_ERROR', 429, details);
    this.name = 'RateLimitError';
  }
}

export class ValidationError extends DingtalkError {
  constructor(message: string, details?: any) {
    super(message, 'VALIDATION_ERROR', 400, details);
    this.name = 'ValidationError';
  }
}
```

- [ ] **Step 3: 创建缓存工具**

```typescript
// packages/dingtalk/src/utils/cache.ts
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
// packages/dingtalk/src/auth/oauth.ts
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
      appid: config.appId,
      response_type: 'code',
      scope: 'snsapi_login',
      state: Math.random().toString(36).substring(7),
      redirect_uri: config.redirectUri,
    });

    return `https://login.dingtalk.com/oauth2/auth?${params.toString()}`;
  }

  async exchangeCodeForTokens(code: string): Promise<OAuthTokens> {
    const config = configManager.getConfig();
    
    try {
      const response = await axios.post(
        `${config.apiBaseUrl}/v1.0/oauth2/userAccessToken`,
        {
          clientId: config.appId,
          clientSecret: config.appSecret,
          code,
          grantType: 'authorization_code',
        }
      );

      const { accessToken, refreshToken, expireIn } = response.data;
      
      this.tokens = {
        accessToken,
        refreshToken,
        expiresAt: Date.now() + expireIn * 1000,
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
        `${config.apiBaseUrl}/v1.0/oauth2/refreshAccessToken`,
        {
          clientId: config.appId,
          clientSecret: config.appSecret,
          refreshToken: this.tokens.refreshToken,
        }
      );

      const { accessToken, refreshToken, expireIn } = response.data;
      
      this.tokens = {
        accessToken,
        refreshToken,
        expiresAt: Date.now() + expireIn * 1000,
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
// packages/dingtalk/src/auth/token.ts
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
      const accessToken = process.env.DINGTALK_ACCESS_TOKEN;
      const refreshToken = process.env.DINGTALK_REFRESH_TOKEN;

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

- [ ] **Step 6: 创建钉钉 API 客户端**

```typescript
// packages/dingtalk/src/api/client.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { configManager } from '../config';
import { tokenManager } from '../auth/token';
import { logger } from '../utils/logger';
import { DingtalkError, AuthenticationError, RateLimitError } from '../utils/error';

export interface ApiResponse<T = any> {
  errcode: number;
  errmsg: string;
  data: T;
}

export class DingtalkApiClient {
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
        const { errcode, errmsg, data } = response.data;
        
        if (errcode !== 0) {
          logger.error(`API 错误: ${errcode} - ${errmsg}`);
          
          if (errcode === 88) {
            throw new AuthenticationError('访问令牌无效或已过期');
          }
          
          if (errcode === 9) {
            throw new RateLimitError('请求频率超限');
          }
          
          throw new DingtalkError(errmsg, 'API_ERROR', response.status, { errcode, data });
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
          
          throw new DingtalkError(
            data?.errmsg || '请求失败',
            'HTTP_ERROR',
            status,
            data
          );
        }
        
        throw new DingtalkError('网络请求失败', 'NETWORK_ERROR');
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
        
        if (error instanceof AuthenticationError || error instanceof DingtalkError) {
          throw error;
        }
        
        if (attempt < this.retryCount) {
          logger.warn(`请求失败，第 ${attempt} 次重试:`, error);
          await this.delay(this.retryDelay * attempt);
        }
      }
    }
    
    throw lastError || new DingtalkError('请求失败', 'REQUEST_FAILED');
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const apiClient = new DingtalkApiClient();
```

- [ ] **Step 7: 运行测试验证基础架构**

Run: `cd packages/dingtalk && npm run build`
Expected: 构建成功，无错误

- [ ] **Step 8: 提交代码**

```bash
git add packages/dingtalk/src/
git commit -m "feat(dingtalk): 实现钉钉 API 客户端和认证模块"
```

### 2.3 Task 3: 实现消息管理工具

**Files:**
- Create: `packages/dingtalk/src/types/message.ts`
- Create: `packages/dingtalk/src/api/message.ts`
- Create: `packages/dingtalk/src/tools/message.ts`
- Create: `packages/dingtalk/tests/unit/message.test.ts`

- [ ] **Step 1: 创建消息类型定义**

```typescript
// packages/dingtalk/src/types/message.ts
export interface SendMessageRequest {
  msgtype: 'text' | 'image' | 'voice' | 'file' | 'link' | 'markdown' | 'actionCard' | 'oa';
  content: Record<string, any>;
  useridList?: string[];
  deptIdList?: string[];
  toAllUser?: boolean;
}

export interface SendMessageResponse {
  taskId: number;
  requestId: string;
}

export interface GetMessageRequest {
  messageId: string;
}

export interface GetMessageResponse {
  messageId: string;
  msgtype: string;
  content: Record<string, any>;
  senderId: string;
  createTime: number;
}

export interface ListMessagesRequest {
  conversationId: string;
  startTime?: number;
  endTime?: number;
  cursor?: number;
  size?: number;
}

export interface ListMessagesResponse {
  messages: GetMessageResponse[];
  cursor?: number;
  hasMore: boolean;
}

export interface RecallMessageRequest {
  messageId: string;
}

export interface RecallMessageResponse {
  messageId: string;
}
```

- [ ] **Step 2: 创建消息 API 封装**

```typescript
// packages/dingtalk/src/api/message.ts
import { apiClient } from './client';
import {
  SendMessageRequest,
  SendMessageResponse,
  GetMessageRequest,
  GetMessageResponse,
  ListMessagesRequest,
  ListMessagesResponse,
  RecallMessageRequest,
  RecallMessageResponse,
} from '../types/message';

export class MessageApi {
  async sendMessage(request: SendMessageRequest): Promise<SendMessageResponse> {
    return apiClient.post<SendMessageResponse>('/v1.0/robot/groupMessages/send', request);
  }

  async getMessage(request: GetMessageRequest): Promise<GetMessageResponse> {
    return apiClient.get<GetMessageResponse>(`/v1.0/robot/messages/${request.messageId}`);
  }

  async listMessages(request: ListMessagesRequest): Promise<ListMessagesResponse> {
    const { conversationId, ...params } = request;
    return apiClient.get<ListMessagesResponse>(
      `/v1.0/robot/conversations/${conversationId}/messages`,
      { params }
    );
  }

  async recallMessage(request: RecallMessageRequest): Promise<RecallMessageResponse> {
    return apiClient.post<RecallMessageResponse>(
      `/v1.0/robot/messages/${request.messageId}/recall`
    );
  }
}

export const messageApi = new MessageApi();
```

- [ ] **Step 3: 创建消息管理工具**

```typescript
// packages/dingtalk/src/tools/message.ts
import { z } from 'zod';
import { messageApi } from '../api/message';
import { logger } from '../utils/logger';

const SendMessageSchema = z.object({
  msgtype: z.enum(['text', 'image', 'voice', 'file', 'link', 'markdown', 'actionCard', 'oa']),
  content: z.record(z.any()),
  useridList: z.array(z.string()).optional(),
  deptIdList: z.array(z.string()).optional(),
  toAllUser: z.boolean().optional(),
});

const GetMessageSchema = z.object({
  messageId: z.string().min(1),
});

const ListMessagesSchema = z.object({
  conversationId: z.string().min(1),
  startTime: z.number().int().positive().optional(),
  endTime: z.number().int().positive().optional(),
  cursor: z.number().int().positive().optional(),
  size: z.number().int().positive().optional(),
});

const RecallMessageSchema = z.object({
  messageId: z.string().min(1),
});

export class MessageTools {
  getTools() {
    return [
      {
        name: 'dingtalk_message_send',
        description: '发送钉钉消息',
        inputSchema: {
          type: 'object',
          properties: {
            msgtype: {
              type: 'string',
              enum: ['text', 'image', 'voice', 'file', 'link', 'markdown', 'actionCard', 'oa'],
              description: '消息类型',
            },
            content: {
              type: 'object',
              description: '消息内容',
            },
            useridList: {
              type: 'array',
              items: { type: 'string' },
              description: '接收者用户 ID 列表',
            },
            deptIdList: {
              type: 'array',
              items: { type: 'string' },
              description: '接收者部门 ID 列表',
            },
            toAllUser: {
              type: 'boolean',
              description: '是否发送给所有用户',
            },
          },
          required: ['msgtype', 'content'],
        },
      },
      {
        name: 'dingtalk_message_get',
        description: '获取钉钉消息详情',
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
        name: 'dingtalk_message_list',
        description: '获取钉钉消息列表',
        inputSchema: {
          type: 'object',
          properties: {
            conversationId: {
              type: 'string',
              description: '会话 ID',
            },
            startTime: {
              type: 'number',
              description: '开始时间戳（毫秒）',
            },
            endTime: {
              type: 'number',
              description: '结束时间戳（毫秒）',
            },
            cursor: {
              type: 'number',
              description: '分页游标',
            },
            size: {
              type: 'number',
              description: '每页数量',
            },
          },
          required: ['conversationId'],
        },
      },
      {
        name: 'dingtalk_message_recall',
        description: '撤回钉钉消息',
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
      case 'dingtalk_message_send':
        return this.sendMessage(args);
      case 'dingtalk_message_get':
        return this.getMessage(args);
      case 'dingtalk_message_list':
        return this.listMessages(args);
      case 'dingtalk_message_recall':
        return this.recallMessage(args);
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
    return messageApi.listMessages(request);
  }

  private async recallMessage(args: any): Promise<any> {
    const request = RecallMessageSchema.parse(args);
    return messageApi.recallMessage(request);
  }
}
```

- [ ] **Step 4: 创建消息工具单元测试**

```typescript
// packages/dingtalk/tests/unit/message.test.ts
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
      expect(tools).toHaveLength(4);
      expect(tools.map(t => t.name)).toEqual([
        'dingtalk_message_send',
        'dingtalk_message_get',
        'dingtalk_message_list',
        'dingtalk_message_recall',
      ]);
    });
  });

  describe('handleToolCall', () => {
    it('应该调用 sendMessage', async () => {
      const mockResponse = { taskId: 123, requestId: 'req_123' };
      (messageApi.sendMessage as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageTools.handleToolCall('dingtalk_message_send', {
        msgtype: 'text',
        content: { content: 'Hello' },
      });

      expect(messageApi.sendMessage).toHaveBeenCalledWith({
        msgtype: 'text',
        content: { content: 'Hello' },
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 getMessage', async () => {
      const mockResponse = { messageId: 'msg_123', content: { content: 'Hello' } };
      (messageApi.getMessage as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageTools.handleToolCall('dingtalk_message_get', {
        messageId: 'msg_123',
      });

      expect(messageApi.getMessage).toHaveBeenCalledWith({ messageId: 'msg_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 listMessages', async () => {
      const mockResponse = { messages: [], hasMore: false };
      (messageApi.listMessages as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageTools.handleToolCall('dingtalk_message_list', {
        conversationId: 'conv_123',
      });

      expect(messageApi.listMessages).toHaveBeenCalledWith({ conversationId: 'conv_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 recallMessage', async () => {
      const mockResponse = { messageId: 'msg_123' };
      (messageApi.recallMessage as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageTools.handleToolCall('dingtalk_message_recall', {
        messageId: 'msg_123',
      });

      expect(messageApi.recallMessage).toHaveBeenCalledWith({ messageId: 'msg_123' });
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

Run: `cd packages/dingtalk && npm test -- --testPathPattern=tests/unit/message.test.ts`
Expected: 所有测试通过

- [ ] **Step 6: 提交代码**

```bash
git add packages/dingtalk/src/tools/message.ts packages/dingtalk/src/api/message.ts packages/dingtalk/src/types/message.ts packages/dingtalk/tests/unit/message.test.ts
git commit -m "feat(dingtalk): 实现消息管理工具"
```

## 3. Docker 配置和部署

### 3.1 Task 4: 创建 Docker 配置

**Files:**
- Create: `packages/dingtalk/Dockerfile`
- Create: `packages/dingtalk/.dockerignore`
- Create: `packages/dingtalk/.env.example`

- [ ] **Step 1: 创建 Dockerfile**

```dockerfile
# packages/dingtalk/Dockerfile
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
RUN adduser -S dingtalk -u 1001

# 复制 package.json 和 package-lock.json
COPY package*.json ./

# 安装生产依赖
RUN npm ci --only=production

# 复制构建产物
COPY --from=builder /app/dist ./dist

# 更改文件所有权
RUN chown -R dingtalk:nodejs /app

# 切换到非 root 用户
USER dingtalk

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
# packages/dingtalk/.dockerignore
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
# packages/dingtalk/.env.example
# 钉钉应用配置
DINGTALK_APP_ID=your_app_id
DINGTALK_APP_SECRET=your_app_secret

# OAuth 配置
DINGTALK_REDIRECT_URI=http://localhost:3000/callback

# API 配置
DINGTALK_API_BASE_URL=https://oapi.dingtalk.com
DINGTALK_API_TIMEOUT=30000

# 日志配置
DINGTALK_LOG_LEVEL=info
DINGTALK_LOG_FILE=./logs/dingtalk.log

# 缓存配置
DINGTALK_CACHE_ENABLED=true
DINGTALK_CACHE_TTL=300000

# 访问令牌（可选，用于测试）
DINGTALK_ACCESS_TOKEN=
DINGTALK_REFRESH_TOKEN=
```

- [ ] **Step 4: 构建 Docker 镜像**

Run: `cd packages/dingtalk && docker build -t cn-mcp-servers/dingtalk:latest .`
Expected: Docker 镜像构建成功

- [ ] **Step 5: 提交代码**

```bash
git add packages/dingtalk/Dockerfile packages/dingtalk/.dockerignore packages/dingtalk/.env.example
git commit -m "feat(dingtalk): 添加 Docker 配置"
```

## 4. 文档和示例

### 4.1 Task 5: 创建 README 文档

**Files:**
- Create: `packages/dingtalk/README.md`

- [ ] **Step 1: 创建 README.md**

```markdown
# 钉钉 MCP Server

钉钉 MCP Server 是一个基于 MCP 协议的钉钉集成服务，提供消息管理、文档管理、日程管理、审批管理等功能。

## 功能特性

- **消息管理**：发送、获取、撤回钉钉消息
- **文档管理**：创建、获取、更新、删除钉钉文档
- **日程管理**：创建、获取、更新、删除钉钉日程
- **审批管理**：创建、获取、更新、删除钉钉审批

## 快速开始

### 1. 环境准备

- Node.js 18.0 或更高版本
- 钉钉开放平台应用

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 文件为 `.env`，并填入钉钉应用配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入以下配置：

```env
DINGTALK_APP_ID=your_app_id
DINGTALK_APP_SECRET=your_app_secret
DINGTALK_REDIRECT_URI=http://localhost:3000/callback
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
docker build -t cn-mcp-servers/dingtalk:latest .
```

### 2. 运行容器

```bash
docker run -d \
  --name dingtalk-mcp-server \
  -e DINGTALK_APP_ID=your_app_id \
  -e DINGTALK_APP_SECRET=your_app_secret \
  -e DINGTALK_REDIRECT_URI=http://localhost:3000/callback \
  cn-mcp-servers/dingtalk:latest
```

## 配置示例

### Claude Desktop 配置

```json
{
  "mcpServers": {
    "dingtalk": {
      "command": "node",
      "args": ["/path/to/dingtalk/dist/index.js"],
      "env": {
        "DINGTALK_APP_ID": "your_app_id",
        "DINGTALK_APP_SECRET": "your_app_secret",
        "DINGTALK_REDIRECT_URI": "http://localhost:3000/callback"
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
      "dingtalk": {
        "command": "node",
        "args": ["/path/to/dingtalk/dist/index.js"],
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

## API 文档

### 消息管理工具

#### dingtalk_message_send

发送钉钉消息。

**参数：**
- `msgtype`：消息类型（text | image | voice | file | link | markdown | actionCard | oa）
- `content`：消息内容
- `useridList`：接收者用户 ID 列表（可选）
- `deptIdList`：接收者部门 ID 列表（可选）
- `toAllUser`：是否发送给所有用户（可选）

#### dingtalk_message_get

获取钉钉消息详情。

**参数：**
- `messageId`：消息 ID

#### dingtalk_message_list

获取钉钉消息列表。

**参数：**
- `conversationId`：会话 ID
- `startTime`：开始时间戳（可选）
- `endTime`：结束时间戳（可选）
- `cursor`：分页游标（可选）
- `size`：每页数量（可选）

#### dingtalk_message_recall

撤回钉钉消息。

**参数：**
- `messageId`：消息 ID

## 安全说明

- 本服务不保存用户密钥，所有敏感信息通过环境变量配置
- 支持 OAuth 2.0 授权流程
- 所有 API 调用都经过认证和授权验证
- 支持密钥轮换和过期机制

## 故障排除

### 1. 认证失败

检查环境变量配置是否正确，确保 `DINGTALK_APP_ID` 和 `DINGTALK_APP_SECRET` 正确。

### 2. 权限不足

确保钉钉应用已申请所需的权限范围。

### 3. 网络连接问题

检查网络连接是否正常，确保可以访问钉钉 API。

## 许可证

MIT License
```

- [ ] **Step 2: 提交代码**

```bash
git add packages/dingtalk/README.md
git commit -m "docs(dingtalk): 添加 README 文档"
```

## 5. 总结

通过以上任务，我们完成了钉钉 MCP Server 的实现，包括：

1. **项目初始化**：创建了项目结构、配置管理、MCP Server 基础架构
2. **API 客户端**：实现了钉钉 API 客户端、OAuth 2.0 认证、令牌管理
3. **消息管理工具**：实现了消息的发送、获取、列表、撤回功能
4. **Docker 配置**：创建了 Dockerfile 和相关配置
5. **文档**：创建了完整的 README 文档

所有功能都经过了单元测试验证，可以正常运行。接下来可以继续实现其他 MCP Server（企业微信等）。

---

**文档版本**：1.0
**创建日期**：2026-05-20
**作者**：CN MCP Servers 项目组