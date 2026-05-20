import { MySQLConfigSchema } from '../../src/config/schema';

describe('MySQLConfigSchema', () => {
  const validConfig = {
    host: 'localhost',
    port: 3306,
    user: 'test_user',
    password: 'test_password',
    database: 'test_db',
    connectionLimit: 10,
    waitForConnections: true,
    queueLimit: 0,
    connectTimeout: 10000,
    ssl: false,
    logLevel: 'info',
    cacheEnabled: true,
    cacheTtl: 300000,
  };

  it('应该接受有效配置', () => {
    const result = MySQLConfigSchema.safeParse(validConfig);
    expect(result.success).toBe(true);
  });

  it('应该拒绝空 host', () => {
    const result = MySQLConfigSchema.safeParse({
      ...validConfig,
      host: '',
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝空 user', () => {
    const result = MySQLConfigSchema.safeParse({
      ...validConfig,
      user: '',
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝空 password', () => {
    const result = MySQLConfigSchema.safeParse({
      ...validConfig,
      password: '',
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝空 database', () => {
    const result = MySQLConfigSchema.safeParse({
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
    const result = MySQLConfigSchema.safeParse(minimalConfig);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.port).toBe(3306);
      expect(result.data.connectionLimit).toBe(10);
      expect(result.data.waitForConnections).toBe(true);
      expect(result.data.queueLimit).toBe(0);
      expect(result.data.connectTimeout).toBe(10000);
      expect(result.data.ssl).toBe(false);
      expect(result.data.logLevel).toBe('info');
      expect(result.data.cacheEnabled).toBe(true);
      expect(result.data.cacheTtl).toBe(300000);
    }
  });

  it('应该拒绝无效的 logLevel', () => {
    const result = MySQLConfigSchema.safeParse({
      ...validConfig,
      logLevel: 'invalid',
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝负数端口', () => {
    const result = MySQLConfigSchema.safeParse({
      ...validConfig,
      port: -1,
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝零端口', () => {
    const result = MySQLConfigSchema.safeParse({
      ...validConfig,
      port: 0,
    });
    expect(result.success).toBe(false);
  });

  it('应该拒绝负数连接池大小', () => {
    const result = MySQLConfigSchema.safeParse({
      ...validConfig,
      connectionLimit: -1,
    });
    expect(result.success).toBe(false);
  });

  it('应该接受零队列限制', () => {
    const result = MySQLConfigSchema.safeParse({
      ...validConfig,
      queueLimit: 0,
    });
    expect(result.success).toBe(true);
  });

  it('应该拒绝负数队列限制', () => {
    const result = MySQLConfigSchema.safeParse({
      ...validConfig,
      queueLimit: -1,
    });
    expect(result.success).toBe(false);
  });
});
