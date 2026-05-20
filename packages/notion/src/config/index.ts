import { NotionConfig, NotionConfigSchema } from './schema';
import dotenv from 'dotenv';

dotenv.config();

export class ConfigManager {
  private config: NotionConfig;

  constructor() {
    this.config = this.loadConfig();
  }

  private loadConfig(): NotionConfig {
    const rawConfig = {
      apiKey: process.env.NOTION_API_KEY,
      apiBaseUrl: process.env.NOTION_API_BASE_URL,
      apiTimeout: process.env.NOTION_API_TIMEOUT ? parseInt(process.env.NOTION_API_TIMEOUT) : undefined,
      logLevel: process.env.NOTION_LOG_LEVEL,
      logFile: process.env.NOTION_LOG_FILE,
      cacheEnabled: process.env.NOTION_CACHE_ENABLED ? process.env.NOTION_CACHE_ENABLED === 'true' : undefined,
      cacheTtl: process.env.NOTION_CACHE_TTL ? parseInt(process.env.NOTION_CACHE_TTL) : undefined,
    };

    // 移除 undefined 值
    const cleanedConfig = Object.fromEntries(
      Object.entries(rawConfig).filter(([_, value]) => value !== undefined)
    );

    return NotionConfigSchema.parse(cleanedConfig);
  }

  getConfig(): NotionConfig {
    return this.config;
  }

  get<K extends keyof NotionConfig>(key: K): NotionConfig[K] {
    return this.config[key];
  }
}

export const configManager = new ConfigManager();
