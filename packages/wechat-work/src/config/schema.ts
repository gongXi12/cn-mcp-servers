import { z } from 'zod';

export const WechatWorkConfigSchema = z.object({
  // 企业微信应用配置
  corpId: z.string().min(1, '企业微信 CorpId 不能为空'),
  corpSecret: z.string().min(1, '企业微信 CorpSecret 不能为空'),
  agentId: z.string().optional(),

  // OAuth 配置
  redirectUri: z.string().url('重定向 URI 格式不正确').optional(),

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
