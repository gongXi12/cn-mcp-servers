import { DingtalkConfigSchema } from '../../src/config/schema';

describe('DingtalkConfigSchema', () => {
  const validConfig = {
    appKey: 'test_app_key',
    appSecret: 'test_app_secret',
    redirectUri: 'http://localhost:3000/callback',
    apiBaseUrl: 'https://oapi.dingtalk.com',
    apiTimeout: 30000,
    logLevel: 'info',
    cacheEnabled: true,
    cacheTtl: 300000,
  };

  it('应该接受有效配置', () => {
    const result = DingtalkConfigSchema.safeParse(validConfig);
    expect(result.success).toBe(true);
  });

  it('应该拒绝空 appKey', () => {
    const result = DingtalkConfigSchema.safeParse({
      ...validConfig,
      appKey: '',
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝空 appSecret', () => {
    const result = DingtalkConfigSchema.safeParse({
      ...validConfig,
      appSecret: '',
    });
    expect(result.success).toBe(false);
  });

  it('应该使用默认值', () => {
    const minimalConfig = {
      appKey: 'test_app_key',
      appSecret: 'test_app_secret',
      redirectUri: 'http://localhost:3000/callback',
    };
    const result = DingtalkConfigSchema.safeParse(minimalConfig);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.apiBaseUrl).toBe('https://oapi.dingtalk.com');
      expect(result.data.apiTimeout).toBe(30000);
      expect(result.data.logLevel).toBe('info');
      expect(result.data.cacheEnabled).toBe(true);
      expect(result.data.cacheTtl).toBe(300000);
    }
  });

  it('应该拒绝无效的 logLevel', () => {
    const result = DingtalkConfigSchema.safeParse({
      ...validConfig,
      logLevel: 'invalid',
    });
    expect(result.success).toBe(false);
  });
});
