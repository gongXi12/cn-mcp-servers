import { CacheManager } from '../../src/utils/cache';

describe('CacheManager', () => {
  let cache: CacheManager;

  beforeEach(() => {
    cache = new CacheManager();
  });

  it('应该存储和获取值', () => {
    cache.set('key1', 'value1');
    expect(cache.get('key1')).toBe('value1');
  });

  it('应该返回 undefined 对于不存在的键', () => {
    expect(cache.get('nonexistent')).toBeUndefined();
  });

  it('应该删除值', () => {
    cache.set('key1', 'value1');
    cache.delete('key1');
    expect(cache.get('key1')).toBeUndefined();
  });

  it('应该清空所有值', () => {
    cache.set('key1', 'value1');
    cache.set('key2', 'value2');
    cache.clear();
    expect(cache.get('key1')).toBeUndefined();
    expect(cache.get('key2')).toBeUndefined();
  });

  it('应该支持自定义 TTL', () => {
    cache.set('key1', 'value1', 1000);
    expect(cache.get('key1')).toBe('value1');
  });

  it('应该在过期后返回 undefined', () => {
    jest.useFakeTimers();
    cache.set('key1', 'value1', 1000);
    jest.advanceTimersByTime(1001);
    expect(cache.get('key1')).toBeUndefined();
    jest.useRealTimers();
  });
});
