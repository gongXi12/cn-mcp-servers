import { GitLabConfigSchema } from '../../src/config/schema';

describe('GitLabConfigSchema', () => {
  const validConfig = {
    personalAccessToken: 'glpat-1234567890abcdef',
    apiBaseUrl: 'https://gitlab.com/api/v4',
    apiTimeout: 30000,
    logLevel: 'info',
    cacheEnabled: true,
    cacheTtl: 300000,
  };

  it('应该接受有效配置', () => {
    const result = GitLabConfigSchema.safeParse(validConfig);
    expect(result.success).toBe(true);
  });

  it('应该拒绝空 personalAccessToken', () => {
    const result = GitLabConfigSchema.safeParse({
      ...validConfig,
      personalAccessToken: '',
    });
    expect(result.success).toBe(false);
  });

  it('应该使用默认值', () => {
    const minimalConfig = {
      personalAccessToken: 'glpat-1234567890abcdef',
    };
    const result = GitLabConfigSchema.safeParse(minimalConfig);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.apiBaseUrl).toBe('https://gitlab.com/api/v4');
      expect(result.data.apiTimeout).toBe(30000);
      expect(result.data.logLevel).toBe('info');
      expect(result.data.cacheEnabled).toBe(true);
      expect(result.data.cacheTtl).toBe(300000);
    }
  });

  it('应该拒绝无效的 logLevel', () => {
    const result = GitLabConfigSchema.safeParse({
      ...validConfig,
      logLevel: 'invalid',
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝无效的 apiBaseUrl', () => {
    const result = GitLabConfigSchema.safeParse({
      ...validConfig,
      apiBaseUrl: 'not-a-url',
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝负数的 apiTimeout', () => {
    const result = GitLabConfigSchema.safeParse({
      ...validConfig,
      apiTimeout: -1,
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝负数的 cacheTtl', () => {
    const result = GitLabConfigSchema.safeParse({
      ...validConfig,
      cacheTtl: -1,
    });
    expect(result.success).toBe(false);
  });

  it('应该接受所有日志级别', () => {
    const levels = ['error', 'warn', 'info', 'debug'];
    for (const level of levels) {
      const result = GitLabConfigSchema.safeParse({
        ...validConfig,
        logLevel: level,
      });
      expect(result.success).toBe(true);
    }
  });

  it('应该接受自定义 GitLab API 基础 URL', () => {
    const result = GitLabConfigSchema.safeParse({
      ...validConfig,
      apiBaseUrl: 'https://gitlab.example.com/api/v4',
    });
    expect(result.success).toBe(true);
  });

  it('应该拒绝非 URL 格式的 apiBaseUrl', () => {
    const result = GitLabConfigSchema.safeParse({
      ...validConfig,
      apiBaseUrl: 'gitlab.example.com/api/v4',
    });
    expect(result.success).toBe(false);
  });
});