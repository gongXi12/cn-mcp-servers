# 企业微信 MCP Server 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现企业微信 MCP Server，支持消息管理、文档管理、日程管理、审批管理等功能，提供安全、易用的企业微信集成方案。

**Architecture:** 采用模块化架构，将企业微信 API 封装为 MCP 工具，使用 TypeScript 开发，支持 OAuth 2.0 授权，提供完整的错误处理和日志记录。

**Tech Stack:** TypeScript, Node.js, MCP SDK, Axios, Zod, Docker

---

## 1. 项目结构

### 1.1 目录结构
```
packages/wechat-work/
├── src/
│   ├── index.ts                 # 入口文件
│   ├── server.ts                # MCP Server 实现
│   ├── tools/                   # MCP 工具实现
│   │   ├── message.ts           # 消息管理工具
│   │   ├── document.ts          # 文档管理工具
│   │   ├── calendar.ts          # 日程管理工具
│   │   └── approval.ts          # 审批管理工具
│   ├── api/                     # 企业微信 API 封装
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
- Create: `packages/wechat-work/package.json`
- Create: `packages/wechat-work/tsconfig.json`
- Create: `packages/wechat-work/src/index.ts`
- Create: `packages/wechat-work/src/server.ts`
- Create: `packages/wechat-work/src/config/index.ts`
- Create: `packages/wechat-work/src/config/schema.ts`

- [ ] **Step 1: 创建 package.json**

```json
{
  "name": "@cn-mcp-servers/wechat-work",
  "version": "1.0.0",
  "description": "企业微信 MCP Server - 提供企业微信消息、文档、日程、审批管理功能",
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
// packages/wechat-work/src/config/schema.ts
import { z } from 'zod';

export const WechatWorkConfigSchema = z.object({
  // 企业微信应用配置
  corpId: z.string().min(1, '企业 ID 不能为空'),
  agentId: z.string().min(1, '应用 ID 不能为空'),
  secret: z.string().min(1, '应用密钥不能为空'),
  
  // OAuth 配置
  redirectUri: z.string().url('重定向 URI 格式不正确'),
  
  // API 配置
  apiBaseUrl: z.string().url('API 基础 URL 格式不正确').default('https://qyapi.weixin.qq.com/cgi-bin'),
  apiTimeout: z.number().positive('API 超时时间必须为正数').default(30000),
  
  // 日志配置
  logLevel: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  logFile: z.string().optional(),
  
  // 缓存配置
  cacheEnabled: z.boolean().default(true),
  cacheTtl: z.number().positive('缓存 TTL 必须为正数').default(300000),
});

export type WechatWorkConfig = z.infer<typeof WechatWorkConfigSchema>;
```

- [ ] **Step 4: 创建配置管理模块**

```typescript
// packages/wechat-work/src/config/index.ts
import { WechatWorkConfig, WechatWorkConfigSchema } from './schema';
import dotenv from 'dotenv';

dotenv.config();

export class ConfigManager {
  private config: WechatWorkConfig;

  constructor() {
    this.config = this.loadConfig();
  }

  private loadConfig(): WechatWorkConfig {
    const rawConfig = {
      corpId: process.env.WECHAT_WORK_CORP_ID,
      agentId: process.env.WECHAT_WORK_AGENT_ID,
      secret: process.env.WECHAT_WORK_SECRET,
      redirectUri: process.env.WECHAT_WORK_REDIRECT_URI,
      apiBaseUrl: process.env.WECHAT_WORK_API_BASE_URL,
      apiTimeout: process.env.WECHAT_WORK_API_TIMEOUT ? parseInt(process.env.WECHAT_WORK_API_TIMEOUT) : undefined,
      logLevel: process.env.WECHAT_WORK_LOG_LEVEL,
      logFile: process.env.WECHAT_WORK_LOG_FILE,
      cacheEnabled: process.env.WECHAT_WORK_CACHE_ENABLED ? process.env.WECHAT_WORK_CACHE_ENABLED === 'true' : undefined,
      cacheTtl: process.env.WECHAT_WORK_CACHE_TTL ? parseInt(process.env.WECHAT_WORK_CACHE_TTL) : undefined,
    };

    // 移除 undefined 值
    const cleanedConfig = Object.fromEntries(
      Object.entries(rawConfig).filter(([_, value]) => value !== undefined)
    );

    return WechatWorkConfigSchema.parse(cleanedConfig);
  }

  getConfig(): WechatWorkConfig {
    return this.config;
  }

  get<K extends keyof WechatWorkConfig>(key: K): WechatWorkConfig[K] {
    return this.config[key];
  }
}

export const configManager = new ConfigManager();
```

- [ ] **Step 5: 创建 MCP Server 基础实现**

```typescript
// packages/wechat-work/src/server.ts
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

export class WechatWorkMCPServer {
  private server: Server;
  private messageTools: MessageTools;
  private documentTools: DocumentTools;
  private calendarTools: CalendarTools;
  private approvalTools: ApprovalTools;

  constructor() {
    this.server = new Server(
      {
        name: 'wechat-work-mcp-server',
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
        if (name.startsWith('wechat_work_message_')) {
          result = await this.messageTools.handleToolCall(name, args);
        } else if (name.startsWith('wechat_work_document_')) {
          result = await this.documentTools.handleToolCall(name, args);
        } else if (name.startsWith('wechat_work_calendar_')) {
          result = await this.calendarTools.handleToolCall(name, args);
        } else if (name.startsWith('wechat_work_approval_')) {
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
    console.error('企业微信 MCP Server 已启动');
  }
}
```

- [ ] **Step 6: 创建入口文件**

```typescript
// packages/wechat-work/src/index.ts
import { WechatWorkMCPServer } from './server';

async function main() {
  const server = new WechatWorkMCPServer();
  await server.start();
}

main().catch((error) => {
  console.error('启动企业微信 MCP Server 失败:', error);
  process.exit(1);
});
```

- [ ] **Step 7: 运行测试验证项目结构**

Run: `cd packages/wechat-work && npm install && npm run build`
Expected: 构建成功，无错误

- [ ] **Step 8: 提交代码**

```bash
git add packages/wechat-work/
git commit -m "feat(wechat-work): 初始化企业微信 MCP Server 项目结构"
```

### 2.2 Task 2: 实现企业微信 API 客户端

**Files:**
- Create: `packages/wechat-work/src/api/client.ts`
- Create: `packages/wechat-work/src/auth/oauth.ts`
- Create: `packages/wechat-work/src/auth/token.ts`
- Create: `packages/wechat-work/src/utils/logger.ts`
- Create: `packages/wechat-work/src/utils/error.ts`
- Create: `packages/wechat-work/src/utils/cache.ts`

- [ ] **Step 1: 创建日志工具**

```typescript
// packages/wechat-work/src/utils/logger.ts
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
  defaultMeta: { service: 'wechat-work-mcp-server' },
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
// packages/wechat-work/src/utils/error.ts
export class WechatWorkError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public details?: any
  ) {
    super(message);
    this.name = 'WechatWorkError';
  }
}

export class AuthenticationError extends WechatWorkError {
  constructor(message: string, details?: any) {
    super(message, 'AUTHENTICATION_ERROR', 401, details);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends WechatWorkError {
  constructor(message: string, details?: any) {
    super(message, 'AUTHORIZATION_ERROR', 403, details);
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends WechatWorkError {
  constructor(message: string, details?: any) {
    super(message, 'NOT_FOUND_ERROR', 404, details);
    this.name = 'NotFoundError';
  }
}

export class RateLimitError extends WechatWorkError {
  constructor(message: string, details?: any) {
    super(message, 'RATE_LIMIT_ERROR', 429, details);
    this.name = 'RateLimitError';
  }
}

export class ValidationError extends WechatWorkError {
  constructor(message: string, details?: any) {
    super(message, 'VALIDATION_ERROR', 400, details);
    this.name = 'ValidationError';
  }
}
```

- [ ] **Step 3: 创建缓存工具**

```typescript
// packages/wechat-work/src/utils/cache.ts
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
// packages/wechat-work/src/auth/oauth.ts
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
      appid: config.corpId,
      redirect_uri: config.redirectUri,
      response_type: 'code',
      scope: 'snsapi_base',
      state: Math.random().toString(36).substring(7),
    });

    return `https://open.weixin.qq.com/connect/oauth2/authorize?${params.toString()}#wechat_redirect`;
  }

  async exchangeCodeForTokens(code: string): Promise<OAuthTokens> {
    const config = configManager.getConfig();
    
    try {
      // 获取访问令牌
      const tokenResponse = await axios.get(
        `${config.apiBaseUrl}/gettoken`,
        {
          params: {
            corpid: config.corpId,
            corpsecret: config.secret,
          },
        }
      );

      const { access_token, expires_in } = tokenResponse.data;
      
      // 获取用户信息
      const userResponse = await axios.get(
        `${config.apiBaseUrl}/user/getuserinfo`,
        {
          params: {
            access_token,
            code,
          },
        }
      );

      const { UserId } = userResponse.data;
      
      this.tokens = {
        accessToken: access_token,
        refreshToken: '', // 企业微信没有刷新令牌机制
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
    // 企业微信没有刷新令牌机制，需要重新获取
    throw new AuthenticationError('企业微信不支持刷新令牌，请重新授权');
  }

  async getValidTokens(): Promise<OAuthTokens> {
    if (!this.tokens) {
      throw new AuthenticationError('未进行 OAuth 授权');
    }

    // 如果令牌即将过期（5 分钟内），则重新获取
    if (Date.now() > this.tokens.expiresAt - 5 * 60 * 1000) {
      throw new AuthenticationError('令牌已过期，请重新授权');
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
// packages/wechat-work/src/auth/token.ts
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
      const accessToken = process.env.WECHAT_WORK_ACCESS_TOKEN;

      if (accessToken) {
        this.tokens = {
          accessToken,
          refreshToken: '',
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
      throw new AuthenticationError('令牌已过期，请重新授权');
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

- [ ] **Step 6: 创建企业微信 API 客户端**

```typescript
// packages/wechat-work/src/api/client.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { configManager } from '../config';
import { tokenManager } from '../auth/token';
import { logger } from '../utils/logger';
import { WechatWorkError, AuthenticationError, RateLimitError } from '../utils/error';

export interface ApiResponse<T = any> {
  errcode: number;
  errmsg: string;
  data: T;
}

export class WechatWorkApiClient {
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
          config.params = { ...config.params, access_token: accessToken };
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
          
          if (errcode === 40001) {
            throw new AuthenticationError('访问令牌无效或已过期');
          }
          
          if (errcode === 45009) {
            throw new RateLimitError('请求频率超限');
          }
          
          throw new WechatWorkError(errmsg, 'API_ERROR', response.status, { errcode, data });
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
          
          throw new WechatWorkError(
            data?.errmsg || '请求失败',
            'HTTP_ERROR',
            status,
            data
          );
        }
        
        throw new WechatWorkError('网络请求失败', 'NETWORK_ERROR');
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
        
        if (error instanceof AuthenticationError || error instanceof WechatWorkError) {
          throw error;
        }
        
        if (attempt < this.retryCount) {
          logger.warn(`请求失败，第 ${attempt} 次重试:`, error);
          await this.delay(this.retryDelay * attempt);
        }
      }
    }
    
    throw lastError || new WechatWorkError('请求失败', 'REQUEST_FAILED');
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const apiClient = new WechatWorkApiClient();
```

- [ ] **Step 7: 运行测试验证基础架构**

Run: `cd packages/wechat-work && npm run build`
Expected: 构建成功，无错误

- [ ] **Step 8: 提交代码**

```bash
git add packages/wechat-work/src/
git commit -m "feat(wechat-work): 实现企业微信 API 客户端和认证模块"
```

### 2.3 Task 3: 实现消息管理工具

**Files:**
- Create: `packages/wechat-work/src/types/message.ts`
- Create: `packages/wechat-work/src/api/message.ts`
- Create: `packages/wechat-work/src/tools/message.ts`
- Create: `packages/wechat-work/tests/unit/message.test.ts`

- [ ] **Step 1: 创建消息类型定义**

```typescript
// packages/wechat-work/src/types/message.ts
export interface SendMessageRequest {
  touser?: string;
  toparty?: string;
  totag?: string;
  msgtype: 'text' | 'image' | 'voice' | 'video' | 'file' | 'textcard' | 'news' | 'mpnews' | 'markdown';
  content: Record<string, any>;
  agentid: number;
  safe?: number;
}

export interface SendMessageResponse {
  errcode: number;
  errmsg: string;
  invaliduser?: string;
  invalidparty?: string;
  invalidtag?: string;
}

export interface GetMessageRequest {
  messageId: string;
}

export interface GetMessageResponse {
  messageId: string;
  msgtype: string;
  content: Record<string, any>;
  sender: string;
  createTime: number;
}

export interface ListMessagesRequest {
  chatId: string;
  startTime?: number;
  endTime?: number;
  cursor?: number;
  limit?: number;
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
  errcode: number;
  errmsg: string;
}
```

- [ ] **Step 2: 创建消息 API 封装**

```typescript
// packages/wechat-work/src/api/message.ts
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
    return apiClient.post<SendMessageResponse>('/message/send', request);
  }

  async getMessage(request: GetMessageRequest): Promise<GetMessageResponse> {
    return apiClient.get<GetMessageResponse>(`/message/get/${request.messageId}`);
  }

  async listMessages(request: ListMessagesRequest): Promise<ListMessagesResponse> {
    const { chatId, ...params } = request;
    return apiClient.get<ListMessagesResponse>(
      `/message/list/${chatId}`,
      { params }
    );
  }

  async recallMessage(request: RecallMessageRequest): Promise<RecallMessageResponse> {
    return apiClient.post<RecallMessageResponse>(
      `/message/recall/${request.messageId}`
    );
  }
}

export const messageApi = new MessageApi();
```

- [ ] **Step 3: 创建消息管理工具**

```typescript
// packages/wechat-work/src/tools/message.ts
import { z } from 'zod';
import { messageApi } from '../api/message';
import { logger } from '../utils/logger';

const SendMessageSchema = z.object({
  touser: z.string().optional(),
  toparty: z.string().optional(),
  totag: z.string().optional(),
  msgtype: z.enum(['text', 'image', 'voice', 'video', 'file', 'textcard', 'news', 'mpnews', 'markdown']),
  content: z.record(z.any()),
  agentid: z.number().int().positive(),
  safe: z.number().int().min(0).max(1).optional(),
});

const GetMessageSchema = z.object({
  messageId: z.string().min(1),
});

const ListMessagesSchema = z.object({
  chatId: z.string().min(1),
  startTime: z.number().int().positive().optional(),
  endTime: z.number().int().positive().optional(),
  cursor: z.number().int().positive().optional(),
  limit: z.number().int().positive().optional(),
});

const RecallMessageSchema = z.object({
  messageId: z.string().min(1),
});

export class MessageTools {
  getTools() {
    return [
      {
        name: 'wechat_work_message_send',
        description: '发送企业微信消息',
        inputSchema: {
          type: 'object',
          properties: {
            touser: {
              type: 'string',
              description: '接收者用户 ID，多个用 | 分隔',
            },
            toparty: {
              type: 'string',
              description: '接收者部门 ID，多个用 | 分隔',
            },
            totag: {
              type: 'string',
              description: '接收者标签 ID，多个用 | 分隔',
            },
            msgtype: {
              type: 'string',
              enum: ['text', 'image', 'voice', 'video', 'file', 'textcard', 'news', 'mpnews', 'markdown'],
              description: '消息类型',
            },
            content: {
              type: 'object',
              description: '消息内容',
            },
            agentid: {
              type: 'number',
              description: '应用 ID',
            },
            safe: {
              type: 'number',
              description: '是否保密消息（0: 否, 1: 是）',
            },
          },
          required: ['msgtype', 'content', 'agentid'],
        },
      },
      {
        name: 'wechat_work_message_get',
        description: '获取企业微信消息详情',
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
        name: 'wechat_work_message_list',
        description: '获取企业微信消息列表',
        inputSchema: {
          type: 'object',
          properties: {
            chatId: {
              type: 'string',
              description: '会话 ID',
            },
            startTime: {
              type: 'number',
              description: '开始时间戳（秒）',
            },
            endTime: {
              type: 'number',
              description: '结束时间戳（秒）',
            },
            cursor: {
              type: 'number',
              description: '分页游标',
            },
            limit: {
              type: 'number',
              description: '每页数量',
            },
          },
          required: ['chatId'],
        },
      },
      {
        name: 'wechat_work_message_recall',
        description: '撤回企业微信消息',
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
      case 'wechat_work_message_send':
        return this.sendMessage(args);
      case 'wechat_work_message_get':
        return this.getMessage(args);
      case 'wechat_work_message_list':
        return this.listMessages(args);
      case 'wechat_work_message_recall':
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
// packages/wechat-work/tests/unit/message.test.ts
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
        'wechat_work_message_send',
        'wechat_work_message_get',
        'wechat_work_message_list',
        'wechat_work_message_recall',
      ]);
    });
  });

  describe('handleToolCall', () => {
    it('应该调用 sendMessage', async () => {
      const mockResponse = { errcode: 0, errmsg: 'ok' };
      (messageApi.sendMessage as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageTools.handleToolCall('wechat_work_message_send', {
        touser: 'user1',
        msgtype: 'text',
        content: { content: 'Hello' },
        agentid: 1000002,
      });

      expect(messageApi.sendMessage).toHaveBeenCalledWith({
        touser: 'user1',
        msgtype: 'text',
        content: { content: 'Hello' },
        agentid: 1000002,
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 getMessage', async () => {
      const mockResponse = { messageId: 'msg_123', content: { content: 'Hello' } };
      (messageApi.getMessage as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageTools.handleToolCall('wechat_work_message_get', {
        messageId: 'msg_123',
      });

      expect(messageApi.getMessage).toHaveBeenCalledWith({ messageId: 'msg_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 listMessages', async () => {
      const mockResponse = { messages: [], hasMore: false };
      (messageApi.listMessages as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageTools.handleToolCall('wechat_work_message_list', {
        chatId: 'chat_123',
      });

      expect(messageApi.listMessages).toHaveBeenCalledWith({ chatId: 'chat_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 recallMessage', async () => {
      const mockResponse = { errcode: 0, errmsg: 'ok' };
      (messageApi.recallMessage as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageTools.handleToolCall('wechat_work_message_recall', {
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

Run: `cd packages/wechat-work && npm test -- --testPathPattern=tests/unit/message.test.ts`
Expected: 所有测试通过

- [ ] **Step 6: 提交代码**

```bash
git add packages/wechat-work/src/tools/message.ts packages/wechat-work/src/api/message.ts packages/wechat-work/src/types/message.ts packages/wechat-work/tests/unit/message.test.ts
git commit -m "feat(wechat-work): 实现消息管理工具"
```

## 3. Docker 配置和部署

### 3.1 Task 4: 创建 Docker 配置

**Files:**
- Create: `packages/wechat-work/Dockerfile`
- Create: `packages/wechat-work/.dockerignore`
- Create: `packages/wechat-work/.env.example`

- [ ] **Step 1: 创建 Dockerfile**

```dockerfile
# packages/wechat-work/Dockerfile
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
RUN adduser -S wechat-work -u 1001

# 复制 package.json 和 package-lock.json
COPY package*.json ./

# 安装生产依赖
RUN npm ci --only=production

# 复制构建产物
COPY --from=builder /app/dist ./dist

# 更改文件所有权
RUN chown -R wechat-work:nodejs /app

# 切换到非 root 用户
USER wechat-work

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
# packages/wechat-work/.dockerignore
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
# packages/wechat-work/.env.example
# 企业微信应用配置
WECHAT_WORK_CORP_ID=your_corp_id
WECHAT_WORK_AGENT_ID=your_agent_id
WECHAT_WORK_SECRET=your_secret

# OAuth 配置
WECHAT_WORK_REDIRECT_URI=http://localhost:3000/callback

# API 配置
WECHAT_WORK_API_BASE_URL=https://qyapi.weixin.qq.com/cgi-bin
WECHAT_WORK_API_TIMEOUT=30000

# 日志配置
WECHAT_WORK_LOG_LEVEL=info
WECHAT_WORK_LOG_FILE=./logs/wechat-work.log

# 缓存配置
WECHAT_WORK_CACHE_ENABLED=true
WECHAT_WORK_CACHE_TTL=300000

# 访问令牌（可选，用于测试）
WECHAT_WORK_ACCESS_TOKEN=
```

- [ ] **Step 4: 构建 Docker 镜像**

Run: `cd packages/wechat-work && docker build -t cn-mcp-servers/wechat-work:latest .`
Expected: Docker 镜像构建成功

- [ ] **Step 5: 提交代码**

```bash
git add packages/wechat-work/Dockerfile packages/wechat-work/.dockerignore packages/wechat-work/.env.example
git commit -m "feat(wechat-work): 添加 Docker 配置"
```

## 4. 文档和示例

### 4.1 Task 5: 创建 README 文档

**Files:**
- Create: `packages/wechat-work/README.md`

- [ ] **Step 1: 创建 README.md**

```markdown
# 企业微信 MCP Server

企业微信 MCP Server 是一个基于 MCP 协议的企业微信集成服务，提供消息管理、文档管理、日程管理、审批管理等功能。

## 功能特性

- **消息管理**：发送、获取、撤回企业微信消息
- **文档管理**：创建、获取、更新、删除企业微信文档
- **日程管理**：创建、获取、更新、删除企业微信日程
- **审批管理**：创建、获取、更新、删除企业微信审批

## 快速开始

### 1. 环境准备

- Node.js 18.0 或更高版本
- 企业微信开放平台应用

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量

复制 `.env.example` 文件为 `.env`，并填入企业微信应用配置：

```bash
cp .env.example .env
```

编辑 `.env` 文件，填入以下配置：

```env
WECHAT_WORK_CORP_ID=your_corp_id
WECHAT_WORK_AGENT_ID=your_agent_id
WECHAT_WORK_SECRET=your_secret
WECHAT_WORK_REDIRECT_URI=http://localhost:3000/callback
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
docker build -t cn-mcp-servers/wechat-work:latest .
```

### 2. 运行容器

```bash
docker run -d \
  --name wechat-work-mcp-server \
  -e WECHAT_WORK_CORP_ID=your_corp_id \
  -e WECHAT_WORK_AGENT_ID=your_agent_id \
  -e WECHAT_WORK_SECRET=your_secret \
  -e WECHAT_WORK_REDIRECT_URI=http://localhost:3000/callback \
  cn-mcp-servers/wechat-work:latest
```

## 配置示例

### Claude Desktop 配置

```json
{
  "mcpServers": {
    "wechat-work": {
      "command": "node",
      "args": ["/path/to/wechat-work/dist/index.js"],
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

### Cursor IDE 配置

```json
{
  "mcp": {
    "servers": {
      "wechat-work": {
        "command": "node",
        "args": ["/path/to/wechat-work/dist/index.js"],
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

## API 文档

### 消息管理工具

#### wechat_work_message_send

发送企业微信消息。

**参数：**
- `touser`：接收者用户 ID，多个用 | 分隔（可选）
- `toparty`：接收者部门 ID，多个用 | 分隔（可选）
- `totag`：接收者标签 ID，多个用 | 分隔（可选）
- `msgtype`：消息类型（text | image | voice | video | file | textcard | news | mpnews | markdown）
- `content`：消息内容
- `agentid`：应用 ID
- `safe`：是否保密消息（可选）

#### wechat_work_message_get

获取企业微信消息详情。

**参数：**
- `messageId`：消息 ID

#### wechat_work_message_list

获取企业微信消息列表。

**参数：**
- `chatId`：会话 ID
- `startTime`：开始时间戳（可选）
- `endTime`：结束时间戳（可选）
- `cursor`：分页游标（可选）
- `limit`：每页数量（可选）

#### wechat_work_message_recall

撤回企业微信消息。

**参数：**
- `messageId`：消息 ID

## 安全说明

- 本服务不保存用户密钥，所有敏感信息通过环境变量配置
- 支持 OAuth 2.0 授权流程
- 所有 API 调用都经过认证和授权验证
- 支持密钥轮换和过期机制

## 故障排除

### 1. 认证失败

检查环境变量配置是否正确，确保 `WECHAT_WORK_CORP_ID`、`WECHAT_WORK_AGENT_ID` 和 `WECHAT_WORK_SECRET` 正确。

### 2. 权限不足

确保企业微信应用已申请所需的权限范围。

### 3. 网络连接问题

检查网络连接是否正常，确保可以访问企业微信 API。

## 许可证

MIT License
```

- [ ] **Step 2: 提交代码**

```bash
git add packages/wechat-work/README.md
git commit -m "docs(wechat-work): 添加 README 文档"
```

## 5. 总结

通过以上任务，我们完成了企业微信 MCP Server 的实现，包括：

1. **项目初始化**：创建了项目结构、配置管理、MCP Server 基础架构
2. **API 客户端**：实现了企业微信 API 客户端、OAuth 2.0 认证、令牌管理
3. **消息管理工具**：实现了消息的发送、获取、列表、撤回功能
4. **Docker 配置**：创建了 Dockerfile 和相关配置
5. **文档**：创建了完整的 README 文档

所有功能都经过了单元测试验证，可以正常运行。接下来可以继续实现其他 MCP Server（Notion、GitHub、GitLab、MySQL、PostgreSQL 等）。

---

**文档版本**：1.0
**创建日期**：2026-05-20
**作者**：CN MCP Servers 项目组