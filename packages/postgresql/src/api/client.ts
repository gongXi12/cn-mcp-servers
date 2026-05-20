import pg from 'pg';
import { configManager } from '../config';
import { logger } from '../utils/logger';
import { PostgreSQLConnectionError, QueryError, AuthenticationError } from '../utils/error';

export class PostgreSQLClient {
  private pool: pg.Pool | null = null;
  private isConnected = false;

  constructor() {
    // 不在构造函数中连接，而是在需要时连接
  }

  private createPool(): pg.Pool {
    const config = configManager.getConfig();

    const poolConfig: pg.PoolConfig = {
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: config.database,
      max: config.max,
      min: config.min,
      idleTimeoutMillis: config.idleTimeoutMillis,
      connectionTimeoutMillis: config.connectionTimeoutMillis,
      ssl: config.ssl
        ? { rejectUnauthorized: config.sslRejectUnauthorized }
        : undefined,
    };

    logger.info('创建 PostgreSQL 连接池', {
      host: config.host,
      port: config.port,
      database: config.database,
      max: config.max,
    });

    return new pg.Pool(poolConfig);
  }

  async connect(): Promise<void> {
    try {
      if (!this.pool) {
        this.pool = this.createPool();
      }

      // 测试连接
      const client = await this.pool.connect();
      await client.query('SELECT 1');
      client.release();

      this.isConnected = true;
      logger.info('PostgreSQL 连接成功');
    } catch (error: unknown) {
      this.isConnected = false;
      const err = error as { code?: string; message?: string };
      if (err.code === '28P01') {
        throw new AuthenticationError(`数据库认证失败: ${err.message}`);
      }
      if (err.code === 'ECONNREFUSED') {
        throw new PostgreSQLConnectionError(`连接被拒绝: ${err.message}`, 'ECONNREFUSED');
      }
      throw new PostgreSQLConnectionError(`连接数据库失败: ${err.message}`, 'CONNECTION_ERROR');
    }
  }

  async disconnect(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
      this.isConnected = false;
      logger.info('PostgreSQL 连接已关闭');
    }
  }

  async query<T = { rows: unknown[]; fields: unknown[] }>(sql: string, params?: unknown[]): Promise<T> {
    if (!this.pool || !this.isConnected) {
      throw new PostgreSQLConnectionError('数据库未连接');
    }

    try {
      logger.debug('执行 SQL 查询', { sql, params });

      const result = await this.pool.query(sql, params);

      return {
        rows: result.rows,
        fields: result.fields,
        rowCount: result.rowCount,
      } as unknown as T;
    } catch (error: unknown) {
      const err = error as { code?: string; errno?: number; sqlState?: string; message?: string };
      logger.error('SQL 查询失败', { sql, error: err.message });
      throw new QueryError(
        `查询失败: ${err.message}`,
        err.sqlState,
        err.errno,
        { sql, params }
      );
    }
  }

  async execute(sql: string, params?: unknown[]): Promise<pg.QueryResult> {
    if (!this.pool || !this.isConnected) {
      throw new PostgreSQLConnectionError('数据库未连接');
    }

    try {
      logger.debug('执行 SQL 语句', { sql, params });

      const result = await this.pool.query(sql, params);

      return result;
    } catch (error: unknown) {
      const err = error as { code?: string; errno?: number; sqlState?: string; message?: string };
      logger.error('SQL 执行失败', { sql, error: err.message });
      throw new QueryError(
        `执行失败: ${err.message}`,
        err.sqlState,
        err.errno,
        { sql, params }
      );
    }
  }

  async getClient(): Promise<pg.PoolClient> {
    if (!this.pool) {
      throw new PostgreSQLConnectionError('连接池未初始化');
    }

    return this.pool.connect();
  }

  getPool(): pg.Pool {
    if (!this.pool) {
      throw new PostgreSQLConnectionError('连接池未初始化');
    }
    return this.pool;
  }

  isPoolConnected(): boolean {
    return this.isConnected;
  }

  // 获取连接池状态
  async getPoolStatus(): Promise<{ totalCount: number; idleCount: number; waitingCount: number }> {
    if (!this.pool) {
      return { totalCount: 0, idleCount: 0, waitingCount: 0 };
    }

    return {
      totalCount: this.pool.totalCount,
      idleCount: this.pool.idleCount,
      waitingCount: this.pool.waitingCount,
    };
  }
}

export const postgresClient = new PostgreSQLClient();
