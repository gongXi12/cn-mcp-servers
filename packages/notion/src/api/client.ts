import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { configManager } from '../config';
import { logger } from '../utils/logger';
import { NotionError, AuthenticationError, RateLimitError } from '../utils/error';

export class NotionApiClient {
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
        'Notion-Version': '2022-06-28',
        Authorization: `Bearer ${config.apiKey}`,
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // 请求拦截器
    this.client.interceptors.request.use(
      (config) => {
        logger.debug(`发送请求: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        logger.error('请求拦截器错误:', error);
        return Promise.reject(error);
      }
    );

    // 响应拦截器
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        logger.debug(`请求成功: ${response.config.url}`);
        return response;
      },
      async (error) => {
        if (error.response) {
          const { status, data } = error.response;
          const message = data?.message || data?.code || '请求失败';

          if (status === 401) {
            throw new AuthenticationError(message, data);
          }

          if (status === 403) {
            throw new AuthenticationError(message, data);
          }

          if (status === 404) {
            throw new NotionError(message, 'NOT_FOUND', status, data);
          }

          if (status === 429) {
            throw new RateLimitError(message, data);
          }

          if (status === 400) {
            throw new NotionError(message, 'VALIDATION_ERROR', status, data);
          }

          throw new NotionError(message, 'HTTP_ERROR', status, data);
        }

        throw new NotionError('网络请求失败', 'NETWORK_ERROR');
      }
    );
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('GET', url, config);
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('POST', url, { ...config, data });
  }

  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('PATCH', url, { ...config, data });
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.request<T>('DELETE', url, config);
  }

  private async request<T>(method: string, url: string, config?: AxiosRequestConfig): Promise<T> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= this.retryCount; attempt++) {
      try {
        const response = await this.client.request<T>({
          method,
          url,
          ...config,
        });

        return response.data;
      } catch (error) {
        lastError = error as Error;

        // 认证错误不重试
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

        // 其他 NotionError 不重试
        if (error instanceof NotionError) {
          throw error;
        }

        if (attempt < this.retryCount) {
          logger.warn(`请求失败，第 ${attempt} 次重试:`, error);
          await this.delay(this.retryDelay * attempt);
        }
      }
    }

    throw lastError || new NotionError('请求失败', 'REQUEST_FAILED');
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const apiClient = new NotionApiClient();
