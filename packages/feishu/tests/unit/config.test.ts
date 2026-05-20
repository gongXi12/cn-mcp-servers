import { FeishuConfigSchema } from '../../src/config/schema';

describe('FeishuConfigSchema', () => {
  const validConfig = {
    appId: 'test_app_id',
    appSecret: 'test_app_secret',
    redirectUri: 'http://localhost:3000/callback',
    apiBaseUrl: 'https://open.feishu.cn/open-apis',
    apiTimeout: 30000,
    logLevel: 'info',
    cacheEnabled: true,
    cacheTtl: 300000,
  };

  it('应该接受有效配置', () => {
    const result = FeishuConfigSchema.safeParse(validConfig);
    expect(result.success).toBe(true);
  });

  it('应该拒绝空 appId', () => {
    const result = FeishuConfigSchema.safeParse({
      ...validConfig,
      appId: '',
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝空 appSecret', () => {
    const result = FeishuConfigSchema.safeParse({
      ...validConfig,
      appSecret: '',
    });
    expect(result.success).toBe(false);
  });

  it('应该使用默认值', () => {
    const minimalConfig = {
      appId: 'test_app_id',
      appSecret: 'test_app_secret',
      redirectUri: 'http://localhost:3000/callback',
    };
    const result = FeishuConfigSchema.safeParse(minimalConfig);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.apiBaseUrl).toBe('https://open.feishu.cn/open-apis');
      expect(result.data.apiTimeout).toBe(30000);
      expect(result.data.logLevel).toBe('info');
      expect(result.data.cacheEnabled).toBe(true);
      expect(result.data.cacheTtl).toBe(300000);
    }
  });

  it('应该拒绝无效的 logLevel', () => {
    const result = FeishuConfigSchema.safeParse({
      ...validConfig,
      logLevel: 'invalid',
    });
    expect(result.success).toBe(false);
  });
});
