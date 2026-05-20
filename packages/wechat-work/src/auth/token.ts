import axios from 'axios';
import { configManager } from '../config';
import { logger } from '../utils/logger';
import { AuthenticationError } from '../utils/error';

export class TokenManager {
  private static instance: TokenManager;
  private initialized = false;
  private accessToken: string | null = null;
  private expiresAt: number = 0;

  private constructor() {}

  static getInstance(): TokenManager {
    if (!TokenManager.instance) {
      TokenManager.instance = new TokenManager();
    }
    return TokenManager.instance;
  }

  async initialize(): Promise<void> {
    if (this.initialized) {
      return;
    }

    try {
      // 尝试从环境变量获取令牌
      const accessToken = process.env.WECHAT_WORK_ACCESS_TOKEN;

      if (accessToken) {
        this.accessToken = accessToken;
        this.expiresAt = Date.now() + 2 * 60 * 60 * 1000; // 假设 2 小时过期
        logger.info('从环境变量加载令牌成功');
      }
    } catch (error) {
      logger.warn('从环境变量加载令牌失败:', error);
    }

    this.initialized = true;
  }

  async getAccessToken(): Promise<string> {
    // 如果令牌即将过期（5 分钟内），则刷新
    if (this.accessToken && Date.now() < this.expiresAt - 5 * 60 * 1000) {
      return this.accessToken;
    }

    // 通过 corpid 和 corpsecret 获取新令牌
    const config = configManager.getConfig();
    try {
      const response = await axios.get(`${config.apiBaseUrl}/gettoken`, {
        params: {
          corpid: config.corpId,
          corpsecret: config.corpSecret,
        },
      });

      const { errcode, errmsg, access_token, expires_in } = response.data;

      if (errcode !== 0) {
        throw new AuthenticationError(`获取访问令牌失败: ${errmsg}`);
      }

      this.accessToken = access_token;
      this.expiresAt = Date.now() + expires_in * 1000;
      logger.info('成功获取访问令牌');
      return this.accessToken!;
    } catch (error) {
      logger.error('获取访问令牌失败:', error);
      throw new AuthenticationError('获取访问令牌失败');
    }
  }

  async setTokens(accessToken: string, expiresIn: number = 7200): Promise<void> {
    this.accessToken = accessToken;
    this.expiresAt = Date.now() + expiresIn * 1000;
    logger.info('令牌已更新');
  }

  clearTokens(): void {
    this.accessToken = null;
    this.expiresAt = 0;
    logger.info('令牌已清除');
  }

  isAuthenticated(): boolean {
    return this.accessToken !== null && Date.now() < this.expiresAt;
  }
}

export const tokenManager = TokenManager.getInstance();
