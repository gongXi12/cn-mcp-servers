import { PostgreSQLConfigSchema } from '../../src/config/schema';

describe('PostgreSQLConfigSchema', () => {
  const validConfig = {
    host: 'localhost',
    port: 5432,
    user: 'test_user',
    password: 'test_password',
    database: 'test_db',
    max: 10,
    min: 2,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
    ssl: false,
    sslRejectUnauthorized: true,
    logLevel: 'info',
    cacheEnabled: true,
    cacheTtl: 300000,
  };

  it('应该接受有效配置', () => {
    const result = PostgreSQLConfigSchema.safeParse(validConfig);
    expect(result.success).toBe(true);
  });

  it('应该拒绝空 host', () => {
    const result = PostgreSQLConfigSchema.safeParse({
      ...validConfig,
      host: '',
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝空 user', () => {
    const result = PostgreSQLConfigSchema.safeParse({
      ...validConfig,
      user: '',
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝空 password', () => {
    const result = PostgreSQLConfigSchema.safeParse({
      ...validConfig,
      password: '',
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝空 database', () => {
    const result = PostgreSQLConfigSchema.safeParse({
      ...validConfig,
      database: '',
    });
    expect(result.success).toBe(false);
  });

  it('应该使用默认值', () => {
    const minimalConfig = {
      host: 'localhost',
      user: 'test_user',
      password: 'test_password',
      database: 'test_db',
    };
    const result = PostgreSQLConfigSchema.safeParse(minimalConfig);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.port).toBe(5432);
      expect(result.data.max).toBe(10);
      expect(result.data.min).toBe(2);
      expect(result.data.idleTimeoutMillis).toBe(30000);
      expect(result.data.connectionTimeoutMillis).toBe(10000);
      expect(result.data.ssl).toBe(false);
      expect(result.data.sslRejectUnauthorized).toBe(true);
      expect(result.data.logLevel).toBe('info');
      expect(result.data.cacheEnabled).toBe(true);
      expect(result.data.cacheTtl).toBe(300000);
    }
  });

  it('应该拒绝无效的 logLevel', () => {
    const result = PostgreSQLConfigSchema.safeParse({
      ...validConfig,
      logLevel: 'invalid',
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝负数端口', () => {
    const result = PostgreSQLConfigSchema.safeParse({
      ...validConfig,
      port: -1,
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝零端口', () => {
    const result = PostgreSQLConfigSchema.safeParse({
      ...validConfig,
      port: 0,
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝负数最大连接数', () => {
    const result = PostgreSQLConfigSchema.safeParse({
      ...validConfig,
      max: -1,
    });
    expect(result.success).toBe(false);
  });

  it('应该接受零最小连接数', () => {
    const result = PostgreSQLConfigSchema.safeParse({
      ...validConfig,
      min: 0,
    });
    expect(result.success).toBe(true);
  });

  it('应该拒绝负数最小连接数', () => {
    const result = PostgreSQLConfigSchema.safeParse({
      ...validConfig,
      min: -1,
    });
    expect(result.success).toBe(false);
  });
});
