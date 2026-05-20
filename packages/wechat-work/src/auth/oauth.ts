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
    if (!config.redirectUri) {
      throw new AuthenticationError('未配置 redirectUri，无法构建 OAuth 授权 URL');
    }

    const params = new URLSearchParams({
      response_type: 'code',
      client_id: config.corpId,
      redirect_uri: config.redirectUri,
      scope: 'snsapi_privateinfo',
      state,
    });

    return `https://open.weixin.qq.com/connect/oauth2/authorize?${params.toString()}#wechat_redirect`;
  }

  async exchangeCodeForTokens(code: string): Promise<OAuthTokens> {
    const config = configManager.getConfig();
    const response = await axios.get(`${config.apiBaseUrl}/user/getuserinfo`, {
      params: {
        code,
        corpid: config.corpId,
        corpsecret: config.corpSecret,
      },
    });

    const { access_token, expires_in } = response.data;
    if (!access_token) {
      throw new AuthenticationError('获取访问令牌失败');
    }

    this.tokens = {
      accessToken: access_token,
      refreshToken: '',
      expiresAt: Date.now() + expires_in * 1000,
    };

    logger.info('成功获取 OAuth 令牌');
    return this.tokens;
  }

  async refreshTokens(): Promise<OAuthTokens> {
    if (!this.tokens?.refreshToken) {
      throw new AuthenticationError('没有刷新令牌');
    }

    const config = configManager.getConfig();
    try {
      const response = await axios.get(`${config.apiBaseUrl}/gettoken`, {
        params: {
          corpid: config.corpId,
          corpsecret: config.corpSecret,
        },
      });

      const { access_token, expires_in } = response.data;

      this.tokens = {
        accessToken: access_token,
        refreshToken: this.tokens.refreshToken,
        expiresAt: Date.now() + expires_in * 1000,
      };

      logger.info('成功刷新 OAuth 令牌');
      return this.tokens;
    } catch (error) {
      logger.error('刷新 OAuth 令牌失败:', error);
      throw new AuthenticationError('刷新 OAuth 令牌失败');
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
