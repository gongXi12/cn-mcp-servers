import { z } from 'zod';

export const DingtalkConfigSchema = z.object({
  // 钉钉应用配置
  appKey: z.string().min(1, '钉钉应用 Key 不能为空'),
  appSecret: z.string().min(1, '钉钉应用密钥不能为空'),

  // OAuth 配置
  redirectUri: z.string().url('重定向 URI 格式不正确').optional(),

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
