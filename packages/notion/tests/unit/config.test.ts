import { NotionConfigSchema } from '../../src/config/schema';

describe('NotionConfigSchema', () => {
  const validConfig = {
    apiKey: 'test_api_key',
    apiBaseUrl: 'https://api.notion.com/v1',
    apiTimeout: 30000,
    logLevel: 'info',
    cacheEnabled: true,
    cacheTtl: 300000,
  };

  it('应该接受有效配置', () => {
    const result = NotionConfigSchema.safeParse(validConfig);
    expect(result.success).toBe(true);
  });

  it('应该拒绝空 apiKey', () => {
    const result = NotionConfigSchema.safeParse({
      ...validConfig,
      apiKey: '',
    });
    expect(result.success).toBe(false);
  });

  it('应该使用默认值', () => {
    const minimalConfig = {
      apiKey: 'test_api_key',
    };
    const result = NotionConfigSchema.safeParse(minimalConfig);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.apiBaseUrl).toBe('https://api.notion.com/v1');
      expect(result.data.apiTimeout).toBe(30000);
      expect(result.data.logLevel).toBe('info');
      expect(result.data.cacheEnabled).toBe(true);
      expect(result.data.cacheTtl).toBe(300000);
    }
  });

  it('应该拒绝无效的 logLevel', () => {
    const result = NotionConfigSchema.safeParse({
      ...validConfig,
      logLevel: 'invalid',
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝无效的 apiBaseUrl', () => {
    const result = NotionConfigSchema.safeParse({
      ...validConfig,
      apiBaseUrl: 'not-a-url',
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝负数的 apiTimeout', () => {
    const result = NotionConfigSchema.safeParse({
      ...validConfig,
      apiTimeout: -1000,
    });
    expect(result.success).toBe(false);
  });
});
