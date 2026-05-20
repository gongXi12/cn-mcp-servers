import { z } from 'zod';

export const PostgreSQLConfigSchema = z.object({
  // 数据库连接配置
  host: z.string().min(1, '数据库主机不能为空'),
  port: z.number().int().positive('端口必须为正数').default(5432),
  user: z.string().min(1, '数据库用户名不能为空'),
  password: z.string().min(1, '数据库密码不能为空'),
  database: z.string().min(1, '数据库名不能为空'),

  // 连接池配置
  max: z.number().int().positive('最大连接数必须为正数').default(10),
  min: z.number().int().min(0, '最小连接数必须为非负数').default(2),
  idleTimeoutMillis: z.number().int().positive('空闲超时必须为正数').default(30000),
  connectionTimeoutMillis: z.number().int().positive('连接超时必须为正数').default(10000),

  // SSL 配置
  ssl: z.boolean().default(false),
  sslRejectUnauthorized: z.boolean().default(true),

  // 日志配置
  logLevel: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  logFile: z.string().optional(),

  // 缓存配置
  cacheEnabled: z.boolean().default(true),
  cacheTtl: z.number().positive('缓存 TTL 必须为正数').default(300000),
});

export type PostgreSQLConfig = z.infer<typeof PostgreSQLConfigSchema>;
