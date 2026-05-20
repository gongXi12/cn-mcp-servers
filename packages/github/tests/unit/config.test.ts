import { GitHubConfigSchema } from '../../src/config/schema';

describe('GitHubConfigSchema', () => {
  const validConfig = {
    personalAccessToken: 'ghp_test_token_1234567890',
    apiBaseUrl: 'https://api.github.com',
    apiTimeout: 30000,
    logLevel: 'info',
    cacheEnabled: true,
    cacheTtl: 300000,
  };

  it('应该接受有效配置', () => {
    const result = GitHubConfigSchema.safeParse(validConfig);
    expect(result.success).toBe(true);
  });

  it('应该拒绝空 personalAccessToken', () => {
    const result = GitHubConfigSchema.safeParse({
      ...validConfig,
      personalAccessToken: '',
    });
    expect(result.success).toBe(false);
  });

  it('应该使用默认值', () => {
    const minimalConfig = {
      personalAccessToken: 'ghp_test_token_1234567890',
    };
    const result = GitHubConfigSchema.safeParse(minimalConfig);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.apiBaseUrl).toBe('https://api.github.com');
      expect(result.data.apiTimeout).toBe(30000);
      expect(result.data.logLevel).toBe('info');
      expect(result.data.cacheEnabled).toBe(true);
      expect(result.data.cacheTtl).toBe(300000);
    }
  });

  it('应该拒绝无效的 logLevel', () => {
    const result = GitHubConfigSchema.safeParse({
      ...validConfig,
      logLevel: 'invalid',
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝无效的 apiBaseUrl', () => {
    const result = GitHubConfigSchema.safeParse({
      ...validConfig,
      apiBaseUrl: 'not-a-url',
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝负数的 apiTimeout', () => {
    const result = GitHubConfigSchema.safeParse({
      ...validConfig,
      apiTimeout: -1,
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝负数的 cacheTtl', () => {
    const result = GitHubConfigSchema.safeParse({
      ...validConfig,
      cacheTtl: -1,
    });
    expect(result.success).toBe(false);
  });

  it('应该接受所有日志级别', () => {
    const levels = ['error', 'warn', 'info', 'debug'];
    for (const level of levels) {
      const result = GitHubConfigSchema.safeParse({
        ...validConfig,
        logLevel: level,
      });
      expect(result.success).toBe(true);
    }
  });
});
