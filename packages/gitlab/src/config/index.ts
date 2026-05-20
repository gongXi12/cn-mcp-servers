import { GitLabConfig, GitLabConfigSchema } from './schema';
import dotenv from 'dotenv';

dotenv.config();

export class ConfigManager {
  private config: GitLabConfig;

  constructor() {
    this.config = this.loadConfig();
  }

  private loadConfig(): GitLabConfig {
    const rawConfig = {
      personalAccessToken: process.env.GITLAB_PERSONAL_ACCESS_TOKEN,
      apiBaseUrl: process.env.GITLAB_API_BASE_URL,
      apiTimeout: process.env.GITLAB_API_TIMEOUT ? parseInt(process.env.GITLAB_API_TIMEOUT) : undefined,
      logLevel: process.env.GITLAB_LOG_LEVEL,
      logFile: process.env.GITLAB_LOG_FILE,
      cacheEnabled: process.env.GITLAB_CACHE_ENABLED ? process.env.GITLAB_CACHE_ENABLED === 'true' : undefined,
      cacheTtl: process.env.GITLAB_CACHE_TTL ? parseInt(process.env.GITLAB_CACHE_TTL) : undefined,
    };

    // 移除 undefined 值
    const cleanedConfig = Object.fromEntries(
      Object.entries(rawConfig).filter(([_, value]) => value !== undefined)
    );

    return GitLabConfigSchema.parse(cleanedConfig);
  }

  getConfig(): GitLabConfig {
    return this.config;
  }

  get<K extends keyof GitLabConfig>(key: K): GitLabConfig[K] {
    return this.config[key];
  }
}

export const configManager = new ConfigManager();