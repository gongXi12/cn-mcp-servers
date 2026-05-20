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
      corpSecret: process.env.WECHAT_WORK_CORP_SECRET,
      agentId: process.env.WECHAT_WORK_AGENT_ID,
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
