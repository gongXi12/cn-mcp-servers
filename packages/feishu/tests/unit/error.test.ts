import {
  FeishuError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  RateLimitError,
  ValidationError,
} from '../../src/utils/error';

describe('Error Classes', () => {
  it('FeishuError 应该正确设置属性', () => {
    const error = new FeishuError('测试错误', 'TEST_ERROR', 500, { detail: 'test' });
    expect(error.message).toBe('测试错误');
    expect(error.code).toBe('TEST_ERROR');
    expect(error.statusCode).toBe(500);
    expect(error.details).toEqual({ detail: 'test' });
    expect(error.name).toBe('FeishuError');
  });

  it('AuthenticationError 应该有正确的状态码', () => {
    const error = new AuthenticationError('认证失败');
    expect(error.statusCode).toBe(401);
    expect(error.code).toBe('AUTHENTICATION_ERROR');
    expect(error.name).toBe('AuthenticationError');
  });

  it('AuthorizationError 应该有正确的状态码', () => {
    const error = new AuthorizationError('授权失败');
    expect(error.statusCode).toBe(403);
    expect(error.code).toBe('AUTHORIZATION_ERROR');
    expect(error.name).toBe('AuthorizationError');
  });

  it('NotFoundError 应该有正确的状态码', () => {
    const error = new NotFoundError('未找到');
    expect(error.statusCode).toBe(404);
    expect(error.code).toBe('NOT_FOUND_ERROR');
    expect(error.name).toBe('NotFoundError');
  });

  it('RateLimitError 应该有正确的状态码', () => {
    const error = new RateLimitError('请求超限');
    expect(error.statusCode).toBe(429);
    expect(error.code).toBe('RATE_LIMIT_ERROR');
    expect(error.name).toBe('RateLimitError');
  });

  it('ValidationError 应该有正确的状态码', () => {
    const error = new ValidationError('验证失败');
    expect(error.statusCode).toBe(400);
    expect(error.code).toBe('VALIDATION_ERROR');
    expect(error.name).toBe('ValidationError');
  });
});
