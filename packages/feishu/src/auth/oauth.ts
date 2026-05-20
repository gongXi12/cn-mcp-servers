import axios from 'axios';
import crypto from 'crypto';
import { configManager } from '../config';
import { logger } from '../utils/logger';
import { AuthenticationError } from '../utils/error';

export interface OAuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

export class OAuthManager {
  private tokens: OAuthTokens | null = null;

  async getAuthorizationUrl(): Promise<string> {
    const config = configManager.getConfig();
    const state = crypto.randomBytes(16).toString('hex');
    const params = new URLSearchParams({
      app_id: config.appId,
      redirect_uri: config.redirectUri,
      response_type: 'code',
      state,
    });

    return `https://open.feishu.cn/open-apis/authen/v1/authorize?${params.toString()}`;
  }

  async exchangeCodeForTokens(code: string): Promise<OAuthTokens> {
    const config = configManager.getConfig();
    return this.requestTokens(`${config.apiBaseUrl}/authen/v1/oidc/access_token`, {
      grant_type: 'authorization_code',
      client_id: config.appId,
      client_secret: config.appSecret,
      code,
      redirect_uri: config.redirectUri,
    });
  }

  async refreshTokens(): Promise<OAuthTokens> {
    if (!this.tokens?.refreshToken) {
      throw new AuthenticationError('没有刷新令牌');
    }

    const config = configManager.getConfig();
    return this.requestTokens(`${config.apiBaseUrl}/authen/v1/oidc/refresh_access_token`, {
      grant_type: 'refresh_token',
      client_id: config.appId,
      client_secret: config.appSecret,
      refresh_token: this.tokens.refreshToken,
    });
  }

  private async requestTokens(url: string, params: object): Promise<OAuthTokens> {
    try {
      const response = await axios.post(url, params);
      const { access_token, refresh_token, expires_in } = response.data;

      this.tokens = {
        accessToken: access_token,
        refreshToken: refresh_token,
        expiresAt: Date.now() + expires_in * 1000,
      };

      logger.info('成功获取 OAuth 令牌');
      return this.tokens;
    } catch (error) {
      logger.error('获取 OAuth 令牌失败:', error);
      throw new AuthenticationError('获取 OAuth 令牌失败');
    }
  }

  async getValidTokens(): Promise<OAuthTokens> {
    if (!this.tokens) {
      throw new AuthenticationError('未进行 OAuth 授权');
    }

    // 如果令牌即将过期（5 分钟内），则刷新
    if (Date.now() > this.tokens.expiresAt - 5 * 60 * 1000) {
      return await this.refreshTokens();
    }

    return this.tokens;
  }

  async getAccessToken(): Promise<string> {
    const tokens = await this.getValidTokens();
    return tokens.accessToken;
  }

  async setTokens(tokens: OAuthTokens): Promise<void> {
    this.tokens = tokens;
    logger.info('OAuth 令牌已更新');
  }

  clearTokens(): void {
    this.tokens = null;
    logger.info('OAuth 令牌已清除');
  }

  isAuthenticated(): boolean {
    return this.tokens !== null;
  }
}

export const oauthManager = new OAuthManager();
