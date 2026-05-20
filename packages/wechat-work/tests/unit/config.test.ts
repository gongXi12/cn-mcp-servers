import { WechatWorkConfigSchema } from '../../src/config/schema';

describe('WechatWorkConfigSchema', () => {
  const validConfig = {
    corpId: 'test_corp_id',
    corpSecret: 'test_corp_secret',
    agentId: 'test_agent_id',
    redirectUri: 'http://localhost:3000/callback',
    apiBaseUrl: 'https://qyapi.weixin.qq.com/cgi-bin',
    apiTimeout: 30000,
    logLevel: 'info',
    cacheEnabled: true,
    cacheTtl: 300000,
  };

  it('应该接受有效配置', () => {
    const result = WechatWorkConfigSchema.safeParse(validConfig);
    expect(result.success).toBe(true);
  });

  it('应该拒绝空 corpId', () => {
    const result = WechatWorkConfigSchema.safeParse({
      ...validConfig,
      corpId: '',
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝空 corpSecret', () => {
    const result = WechatWorkConfigSchema.safeParse({
      ...validConfig,
      corpSecret: '',
    });
    expect(result.success).toBe(false);
  });

  it('应该使用默认值', () => {
    const minimalConfig = {
      corpId: 'test_corp_id',
      corpSecret: 'test_corp_secret',
    };
    const result = WechatWorkConfigSchema.safeParse(minimalConfig);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.apiBaseUrl).toBe('https://qyapi.weixin.qq.com/cgi-bin');
      expect(result.data.apiTimeout).toBe(30000);
      expect(result.data.logLevel).toBe('info');
      expect(result.data.cacheEnabled).toBe(true);
      expect(result.data.cacheTtl).toBe(300000);
    }
  });

  it('应该拒绝无效的 logLevel', () => {
    const result = WechatWorkConfigSchema.safeParse({
      ...validConfig,
      logLevel: 'invalid',
    });
    expect(result.success).toBe(false);
  });

  it('应该接受可选的 agentId', () => {
    const configWithoutAgentId = {
      corpId: 'test_corp_id',
      corpSecret: 'test_corp_secret',
    };
    const result = WechatWorkConfigSchema.safeParse(configWithoutAgentId);
    expect(result.success).toBe(true);
  });
});
