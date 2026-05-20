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
      appKey: process.env.DINGTALK_APP_KEY,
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
