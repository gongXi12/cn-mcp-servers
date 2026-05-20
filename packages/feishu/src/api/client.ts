import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { configManager } from '../config';
import { tokenManager } from '../auth/token';
import { logger } from '../utils/logger';
import { FeishuError, AuthenticationError, RateLimitError } from '../utils/error';

export interface ApiResponse<T = any> {
  code: number;
  msg: string;
  data: T;
}

export class FeishuApiClient {
  private client: AxiosInstance;
  private retryCount = 3;
  private retryDelay = 1000;

  constructor() {
    const config = configManager.getConfig();

    this.client = axios.create({
      baseURL: config.apiBaseUrl,
      timeout: config.apiTimeout,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // 请求拦截器
    this.client.interceptors.request.use(
      async (config) => {
        try {
          const accessToken = await tokenManager.getAccessToken();
          config.headers.Authorization = `Bearer ${accessToken}`;
          logger.debug(`发送请求: ${config.method?.toUpperCase()} ${config.url}`);
        } catch (error) {
          logger.error('获取访问令牌失败:', error);
          throw error;
        }
        return config;
      },
      (error) => {
        logger.error('请求拦截器错误:', error);
        return Promise.reject(error);
      }
    );

    // 响应拦截器
    this.client.interceptors.response.use(
      (response: AxiosResponse<ApiResponse>) => {
        const { code, msg, data } = response.data;

        if (code !== 0) {
          logger.error(`API 错误: ${code} - ${msg}`);

          if (code === 99991663) {
            throw new AuthenticationError('访问令牌无效或已过期');
          }

          if (code === 99991664) {
            throw new RateLimitError('请求频率超限');
          }

          throw new FeishuError(msg, 'API_ERROR', response.status, { code, data });
        }

        logger.debug(`请求成功: ${response.config.url}`);
        return response;
      },
      async (error) => {
        if (error.response) {
          const { status, data } = error.response;

          if (status === 401) {
            throw new AuthenticationError('认证失败');
          }

          if (status === 429) {
            throw new RateLimitError('请求频率超限');
          }

          throw new FeishuError(
            data?.msg || '请求失败',
            'HTTP_ERROR',
            status,
            data
          );
        }

        throw new FeishuError('网络请求失败', 'NETWORK_ERROR');
      }
    );
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('GET', url, config);
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('POST', url, { ...config, data });
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('PUT', url, { ...config, data });
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('DELETE', url, config);
  }

  private async request<T>(method: string, url: string, config?: AxiosRequestConfig): Promise<T> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= this.retryCount; attempt++) {
      try {
        const response = await this.client.request<ApiResponse<T>>({
          method,
          url,
          ...config,
        });

        return response.data.data;
      } catch (error) {
        lastError = error as Error;

        // 只有认证错误不重试
        if (error instanceof AuthenticationError) {
          throw error;
        }

        // RateLimitError 需要重试
        if (error instanceof RateLimitError) {
          if (attempt < this.retryCount) {
            const delay = this.retryDelay * Math.pow(2, attempt - 1); // 指数退避
            logger.warn(`请求被限流，第 ${attempt} 次重试，等待 ${delay}ms`);
            await this.delay(delay);
            continue;
          }
          throw error;
        }

        // 其他 FeishuError 不重试
        if (error instanceof FeishuError) {
          throw error;
        }

        if (attempt < this.retryCount) {
          logger.warn(`请求失败，第 ${attempt} 次重试:`, error);
          await this.delay(this.retryDelay * attempt);
        }
      }
    }

    throw lastError || new FeishuError('请求失败', 'REQUEST_FAILED');
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const apiClient = new FeishuApiClient();
