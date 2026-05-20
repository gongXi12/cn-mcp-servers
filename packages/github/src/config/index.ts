import { GitHubConfig, GitHubConfigSchema } from './schema';
import dotenv from 'dotenv';

dotenv.config();

export class ConfigManager {
  private config: GitHubConfig;

  constructor() {
    this.config = this.loadConfig();
  }

  private loadConfig(): GitHubConfig {
    const rawConfig = {
      personalAccessToken: process.env.GITHUB_PERSONAL_ACCESS_TOKEN,
      apiBaseUrl: process.env.GITHUB_API_BASE_URL,
      apiTimeout: process.env.GITHUB_API_TIMEOUT ? parseInt(process.env.GITHUB_API_TIMEOUT) : undefined,
      logLevel: process.env.GITHUB_LOG_LEVEL,
      logFile: process.env.GITHUB_LOG_FILE,
      cacheEnabled: process.env.GITHUB_CACHE_ENABLED ? process.env.GITHUB_CACHE_ENABLED === 'true' : undefined,
      cacheTtl: process.env.GITHUB_CACHE_TTL ? parseInt(process.env.GITHUB_CACHE_TTL) : undefined,
    };

    // 移除 undefined 值
    const cleanedConfig = Object.fromEntries(
      Object.entries(rawConfig).filter(([_, value]) => value !== undefined)
    );

    return GitHubConfigSchema.parse(cleanedConfig);
  }

  getConfig(): GitHubConfig {
    return this.config;
  }

  get<K extends keyof GitHubConfig>(key: K): GitHubConfig[K] {
    return this.config[key];
  }
}

export const configManager = new ConfigManager();
