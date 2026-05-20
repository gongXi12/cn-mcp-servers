import mysql from 'mysql2/promise';
import { configManager } from '../config';
import { logger } from '../utils/logger';
import { MySQLConnectionError, QueryError, AuthenticationError } from '../utils/error';

export class MySQLClient {
  private pool: mysql.Pool | null = null;
  private isConnected = false;

  constructor() {
    // 不在构造函数中连接，而是在需要时连接
  }

  private createPool(): mysql.Pool {
    const config = configManager.getConfig();

    const poolConfig: mysql.PoolOptions = {
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: config.database,
      connectionLimit: config.connectionLimit,
      waitForConnections: config.waitForConnections,
      queueLimit: config.queueLimit,
      connectTimeout: config.connectTimeout,
      ssl: config.ssl ? {} : undefined,
    };

    logger.info('创建 MySQL 连接池', {
      host: config.host,
      port: config.port,
      database: config.database,
      connectionLimit: config.connectionLimit,
    });

    return mysql.createPool(poolConfig);
  }

  async connect(): Promise<void> {
    try {
      if (!this.pool) {
        this.pool = this.createPool();
      }

      // 测试连接
      const connection = await this.pool.getConnection();
      await connection.ping();
      connection.release();

      this.isConnected = true;
      logger.info('MySQL 连接成功');
    } catch (error: unknown) {
      this.isConnected = false;
      const err = error as { code?: string; message?: string };
      if (err.code === 'ER_ACCESS_DENIED_ERROR') {
        throw new AuthenticationError(`数据库认证失败: ${err.message}`);
      }
      if (err.code === 'ECONNREFUSED') {
        throw new MySQLConnectionError(`连接被拒绝: ${err.message}`, 'ECONNREFUSED');
      }
      throw new MySQLConnectionError(`连接数据库失败: ${err.message}`, 'CONNECTION_ERROR');
    }
  }

  async disconnect(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
      this.isConnected = false;
      logger.info('MySQL 连接已关闭');
    }
  }

  async query<T = unknown>(sql: string, params?: unknown[]): Promise<T> {
    if (!this.pool || !this.isConnected) {
      throw new MySQLConnectionError('数据库未连接');
    }

    try {
      logger.debug('执行 SQL 查询', { sql, params });

      const [rows, fields] = await this.pool.query(sql, params);

      return { rows, fields } as unknown as T;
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

  async execute(sql: string, params?: unknown[]): Promise<mysql.OkPacket | mysql.ResultSetHeader> {
    if (!this.pool || !this.isConnected) {
      throw new MySQLConnectionError('数据库未连接');
    }

    try {
      logger.debug('执行 SQL 语句', { sql, params });

      const [result] = await this.pool.query(sql, params);

      return result as mysql.OkPacket | mysql.ResultSetHeader;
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

  async getConnection(): Promise<mysql.PoolConnection> {
    if (!this.pool) {
      throw new MySQLConnectionError('连接池未初始化');
    }

    return this.pool.getConnection();
  }

  getPool(): mysql.Pool {
    if (!this.pool) {
      throw new MySQLConnectionError('连接池未初始化');
    }
    return this.pool;
  }

  isPoolConnected(): boolean {
    return this.isConnected;
  }

  // 获取连接池状态
  getPoolStatus(): { totalConnections: number; activeConnections: number; idleConnections: number } {
    if (!this.pool) {
      return { totalConnections: 0, activeConnections: 0, idleConnections: 0 };
    }

    // mysql2 不直接提供这些信息，返回基本状态
    return {
      totalConnections: configManager.get('connectionLimit'),
      activeConnections: 0,
      idleConnections: configManager.get('connectionLimit'),
    };
  }
}

export const mysqlClient = new MySQLClient();
