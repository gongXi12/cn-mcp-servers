import { z } from 'zod';

export const GitLabConfigSchema = z.object({
  // GitLab 认证配置
  personalAccessToken: z.string().min(1, 'GitLab Personal Access Token 不能为空'),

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