import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { configManager } from '../config';
import { logger } from '../utils/logger';
import { GitHubError, AuthenticationError, AuthorizationError, NotFoundError, RateLimitError } from '../utils/error';

export class GitHubApiClient {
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
        'Accept': 'application/vnd.github.v3+json',
        'Authorization': `Bearer ${config.personalAccessToken}`,
        'User-Agent': 'github-mcp-server',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // 响应拦截器
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        logger.debug(`请求成功: ${response.config.method?.toUpperCase()} ${response.config.url}`);
        return response;
      },
      async (error) => {
        if (error.response) {
          const { status, data, headers } = error.response;
          const message = data?.message || data?.error || '请求失败';

          if (status === 401) {
            throw new AuthenticationError('认证失败，请检查 Personal Access Token', { status, message });
          }

          if (status === 403) {
            throw new AuthorizationError(`权限不足: ${message}`, { status, message });
          }

          if (status === 404) {
            throw new NotFoundError(`资源未找到: ${message}`, { status, message });
          }

          if (status === 429) {
            const resetAt = headers['x-ratelimit-reset'];
            throw new RateLimitError(
              `请求频率超限，请稍后重试`,
              resetAt ? new Date(parseInt(resetAt) * 1000).toISOString() : undefined,
              { status, message, headers }
            );
          }

          throw new GitHubError(message, 'HTTP_ERROR', status, { data });
        }

        throw new GitHubError('网络请求失败', 'NETWORK_ERROR');
      }
    );
  }

  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.requestWithRetry<T>('GET', url, config);
    return response.data as T;
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.requestWithRetry<T>('POST', url, { ...config, data });
    return response.data as T;
  }

  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.requestWithRetry<T>('PATCH', url, { ...config, data });
    return response.data as T;
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.requestWithRetry<T>('PUT', url, { ...config, data });
    return response.data as T;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.requestWithRetry<T>('DELETE', url, config);
    return response.data as T;
  }

  private async requestWithRetry<T>(method: string, url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= this.retryCount; attempt++) {
      try {
        const response = await this.client.request<T>({
          method,
          url,
          ...config,
        });
        return response;
      } catch (error) {
        lastError = error as Error;

        // 认证、授权、404 错误不重试
        if (error instanceof AuthenticationError || error instanceof AuthorizationError || error instanceof NotFoundError) {
          throw error;
        }

        // RateLimitError 需要重试
        if (error instanceof RateLimitError) {
          if (attempt < this.retryCount) {
            const delay = this.retryDelay * Math.pow(2, attempt - 1);
            logger.warn(`请求被限流，第 ${attempt} 次重试，等待 ${delay}ms`);
            await this.delay(delay);
            continue;
          }
          throw error;
        }

        // 其他 GitHubError 不重试
        if (error instanceof GitHubError) {
          throw error;
        }

        if (attempt < this.retryCount) {
          logger.warn(`请求失败，第 ${attempt} 次重试:`, error);
          await this.delay(this.retryDelay * attempt);
        }
      }
    }

    throw lastError || new GitHubError('请求失败', 'REQUEST_FAILED');
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const apiClient = new GitHubApiClient();
