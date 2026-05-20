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
