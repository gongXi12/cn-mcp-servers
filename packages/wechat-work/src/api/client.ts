import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { configManager } from '../config';
import { tokenManager } from '../auth/token';
import { logger } from '../utils/logger';
import { WechatWorkError, AuthenticationError, RateLimitError } from '../utils/error';

export interface ApiResponse<T = any> {
  errcode: number;
  errmsg: string;
  data: T;
}

export class WechatWorkApiClient {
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
          config.params = { ...config.params, access_token: accessToken };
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
        const { errcode, errmsg, data } = response.data;

        if (errcode !== 0) {
          logger.error(`API 错误: ${errcode} - ${errmsg}`);

          if (errcode === 40001) {
            throw new AuthenticationError('访问令牌无效或已过期');
          }

          if (errcode === 45009) {
            throw new RateLimitError('API 调用次数超限');
          }

          if (errcode === 46003) {
            throw new AuthenticationError('没有操作权限');
          }

          throw new WechatWorkError(errmsg, 'API_ERROR', response.status, { errcode, data });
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

          throw new WechatWorkError(
            data?.errmsg || '请求失败',
            'HTTP_ERROR',
            status,
            data
          );
        }

        throw new WechatWorkError('网络请求失败', 'NETWORK_ERROR');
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

        // 其他 WechatWorkError 不重试
        if (error instanceof WechatWorkError) {
          throw error;
        }

        if (attempt < this.retryCount) {
          logger.warn(`请求失败，第 ${attempt} 次重试:`, error);
          await this.delay(this.retryDelay * attempt);
        }
      }
    }

    throw lastError || new WechatWorkError('请求失败', 'REQUEST_FAILED');
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

let _apiClient: WechatWorkApiClient | null = null;

export function getApiClient(): WechatWorkApiClient {
  if (!_apiClient) {
    _apiClient = new WechatWorkApiClient();
  }
  return _apiClient;
}

export const apiClient = {
  get: <T>(url: string, config?: AxiosRequestConfig) => getApiClient().get<T>(url, config),
  post: <T>(url: string, data?: any, config?: AxiosRequestConfig) => getApiClient().post<T>(url, data, config),
  put: <T>(url: string, data?: any, config?: AxiosRequestConfig) => getApiClient().put<T>(url, data, config),
  delete: <T>(url: string, config?: AxiosRequestConfig) => getApiClient().delete<T>(url, config),
};
