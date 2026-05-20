import { oauthManager, OAuthTokens } from './oauth';
import { logger } from '../utils/logger';
import { AuthenticationError } from '../utils/error';

export class TokenManager {
  private static instance: TokenManager;
  private initialized = false;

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
      const accessToken = process.env.DINGTALK_ACCESS_TOKEN;
      const refreshToken = process.env.DINGTALK_REFRESH_TOKEN;

      if (accessToken && refreshToken) {
        const tokens: OAuthTokens = {
          accessToken,
          refreshToken,
          expiresAt: Date.now() + 2 * 60 * 60 * 1000, // 假设 2 小时过期
        };
        await oauthManager.setTokens(tokens);
        logger.info('从环境变量加载令牌成功');
      }
    } catch (error) {
      logger.warn('从环境变量加载令牌失败:', error);
    }

    this.initialized = true;
  }

  async getAccessToken(): Promise<string> {
    try {
      return await oauthManager.getAccessToken();
    } catch (error) {
      throw new AuthenticationError('未配置访问令牌，请先进行 OAuth 授权');
    }
  }

  async setTokens(tokens: OAuthTokens): Promise<void> {
    await oauthManager.setTokens(tokens);
    logger.info('令牌已更新');
  }

  clearTokens(): void {
    oauthManager.clearTokens();
    logger.info('令牌已清除');
  }

  isAuthenticated(): boolean {
    return oauthManager.isAuthenticated();
  }
}

export const tokenManager = TokenManager.getInstance();
