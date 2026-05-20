import { PostgreSQLConfig, PostgreSQLConfigSchema } from './schema';
import dotenv from 'dotenv';

dotenv.config();

export class ConfigManager {
  private config: PostgreSQLConfig;

  constructor() {
    this.config = this.loadConfig();
  }

  private loadConfig(): PostgreSQLConfig {
    const rawConfig = {
      host: process.env.POSTGRES_HOST,
      port: process.env.POSTGRES_PORT ? parseInt(process.env.POSTGRES_PORT, 10) : undefined,
      user: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      database: process.env.POSTGRES_DATABASE,
      max: process.env.POSTGRES_MAX ? parseInt(process.env.POSTGRES_MAX, 10) : undefined,
      min: process.env.POSTGRES_MIN ? parseInt(process.env.POSTGRES_MIN, 10) : undefined,
      idleTimeoutMillis: process.env.POSTGRES_IDLE_TIMEOUT ? parseInt(process.env.POSTGRES_IDLE_TIMEOUT, 10) : undefined,
      connectionTimeoutMillis: process.env.POSTGRES_CONNECT_TIMEOUT ? parseInt(process.env.POSTGRES_CONNECT_TIMEOUT, 10) : undefined,
      ssl: process.env.POSTGRES_SSL ? process.env.POSTGRES_SSL === 'true' : undefined,
      sslRejectUnauthorized: process.env.POSTGRES_SSL_REJECT_UNAUTHORIZED ? process.env.POSTGRES_SSL_REJECT_UNAUTHORIZED === 'true' : undefined,
      logLevel: process.env.POSTGRES_LOG_LEVEL as 'error' | 'warn' | 'info' | 'debug' | undefined,
      logFile: process.env.POSTGRES_LOG_FILE,
      cacheEnabled: process.env.POSTGRES_CACHE_ENABLED ? process.env.POSTGRES_CACHE_ENABLED === 'true' : undefined,
      cacheTtl: process.env.POSTGRES_CACHE_TTL ? parseInt(process.env.POSTGRES_CACHE_TTL, 10) : undefined,
    };

    // 移除 undefined 值
    const cleanedConfig = Object.fromEntries(
      Object.entries(rawConfig).filter(([_, value]) => value !== undefined)
    );

    return PostgreSQLConfigSchema.parse(cleanedConfig);
  }

  getConfig(): PostgreSQLConfig {
    return this.config;
  }

  get<K extends keyof PostgreSQLConfig>(key: K): PostgreSQLConfig[K] {
    return this.config[key];
  }
}

export const configManager = new ConfigManager();
