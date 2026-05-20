import { MySQLConfig, MySQLConfigSchema } from './schema';
import dotenv from 'dotenv';

dotenv.config();

export class ConfigManager {
  private config: MySQLConfig;

  constructor() {
    this.config = this.loadConfig();
  }

  private loadConfig(): MySQLConfig {
    const rawConfig = {
      host: process.env.MYSQL_HOST,
      port: process.env.MYSQL_PORT ? parseInt(process.env.MYSQL_PORT, 10) : undefined,
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
      connectionLimit: process.env.MYSQL_CONNECTION_LIMIT ? parseInt(process.env.MYSQL_CONNECTION_LIMIT, 10) : undefined,
      waitForConnections: process.env.MYSQL_WAIT_FOR_CONNECTIONS ? process.env.MYSQL_WAIT_FOR_CONNECTIONS === 'true' : undefined,
      queueLimit: process.env.MYSQL_QUEUE_LIMIT ? parseInt(process.env.MYSQL_QUEUE_LIMIT, 10) : undefined,
      connectTimeout: process.env.MYSQL_CONNECT_TIMEOUT ? parseInt(process.env.MYSQL_CONNECT_TIMEOUT, 10) : undefined,
      ssl: process.env.MYSQL_SSL ? process.env.MYSQL_SSL === 'true' : undefined,
      logLevel: process.env.MYSQL_LOG_LEVEL as 'error' | 'warn' | 'info' | 'debug' | undefined,
      logFile: process.env.MYSQL_LOG_FILE,
      cacheEnabled: process.env.MYSQL_CACHE_ENABLED ? process.env.MYSQL_CACHE_ENABLED === 'true' : undefined,
      cacheTtl: process.env.MYSQL_CACHE_TTL ? parseInt(process.env.MYSQL_CACHE_TTL, 10) : undefined,
    };

    // 移除 undefined 值
    const cleanedConfig = Object.fromEntries(
      Object.entries(rawConfig).filter(([_, value]) => value !== undefined)
    );

    return MySQLConfigSchema.parse(cleanedConfig);
  }

  getConfig(): MySQLConfig {
    return this.config;
  }

  get<K extends keyof MySQLConfig>(key: K): MySQLConfig[K] {
    return this.config[key];
  }
}

export const configManager = new ConfigManager();
