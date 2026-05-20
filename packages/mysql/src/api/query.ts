import { mysqlClient } from './client';
import { configManager } from '../config';
import { logger } from '../utils/logger';
import { CacheManager } from '../utils/cache';
import {
  QueryResult,
  TableSchema,
  ColumnInfo,
  IndexInfo,
  ForeignKeyInfo,
  DatabaseInfo,
  TableInfo,
  ExecuteResult
} from '../types';

export class MySQLQuery {
  private cache: CacheManager;

  constructor() {
    const config = configManager.getConfig();
    this.cache = new CacheManager(config.cacheTtl);
  }

  // 执行 SQL 查询
  async query(sql: string, params?: unknown[]): Promise<QueryResult> {
    const result = await mysqlClient.query<{ rows: unknown[]; fields: unknown[] }>(sql, params);

    return {
      rows: result.rows as Record<string, unknown>[],
      fields: result.fields as QueryResult['fields'],
    };
  }

  // 执行 SQL 语句（INSERT、UPDATE、DELETE）
  async execute(sql: string, params?: unknown[]): Promise<ExecuteResult> {
    const result = await mysqlClient.execute(sql, params);

    return {
      command: result.constructor.name,
      affectedRows: result.affectedRows || 0,
      insertId: result.insertId || 0,
      changedRows: (result as { changedRows?: number }).changedRows || 0,
      warningCount: (result as { warningCount?: number }).warningCount || 0,
    };
  }

  // 获取表结构信息
  async getTableSchema(tableName: string): Promise<TableSchema> {
    const cacheKey = `schema:${tableName}`;
    const cached = this.cache.get<TableSchema>(cacheKey);

    if (cached) {
      logger.debug('从缓存获取表结构', { tableName });
      return cached;
    }

    // 获取表基本信息
    const [tables] = await mysqlClient.query<unknown[]>(
      `SELECT TABLE_NAME, TABLE_TYPE, ENGINE, TABLE_COLLATION, TABLE_COMMENT
       FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?`,
      [configManager.get('database'), tableName]
    );

    if (!Array.isArray(tables) || tables.length === 0) {
      throw new Error(`表 '${tableName}' 不存在`);
    }

    const tableInfo = tables[0] as Record<string, unknown>;

    // 获取列信息
    const [columns] = await mysqlClient.query<unknown[]>(
      `SELECT COLUMN_NAME, DATA_TYPE, COLUMN_TYPE, IS_NULLABLE, COLUMN_DEFAULT,
              COLUMN_KEY, EXTRA, COLUMN_COMMENT
       FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
       ORDER BY ORDINAL_POSITION`,
      [configManager.get('database'), tableName]
    );

    // 获取索引信息
    const [indexes] = await mysqlClient.query<unknown[]>(
      `SELECT INDEX_NAME, NON_UNIQUE, GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX) as COLUMNS, INDEX_COMMENT
       FROM information_schema.STATISTICS
       WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
       GROUP BY INDEX_NAME, NON_UNIQUE, INDEX_COMMENT`,
      [configManager.get('database'), tableName]
    );

    // 获取外键信息
    const [foreignKeys] = await mysqlClient.query<unknown[]>(
      `SELECT CONSTRAINT_NAME,
              GROUP_CONCAT(COLUMN_NAME ORDER BY ORDINAL_POSITION) as COLUMNS,
              REFERENCED_TABLE_NAME,
              GROUP_CONCAT(REFERENCED_COLUMN_NAME ORDER BY ORDINAL_POSITION) as REFERENCED_COLUMNS,
              UPDATE_RULE, DELETE_RULE
       FROM information_schema.KEY_COLUMN_USAGE
       JOIN information_schema.REFERENTIAL_CONSTRAINTS
         ON KEY_COLUMN_USAGE.CONSTRAINT_NAME = REFERENTIAL_CONSTRAINTS.CONSTRAINT_NAME
         AND KEY_COLUMN_USAGE.TABLE_SCHEMA = REFERENTIAL_CONSTRAINTS.CONSTRAINT_SCHEMA
       WHERE KEY_COLUMN_USAGE.TABLE_SCHEMA = ? AND KEY_COLUMN_USAGE.TABLE_NAME = ?
         AND REFERENCED_TABLE_NAME IS NOT NULL
       GROUP BY CONSTRAINT_NAME, REFERENCED_TABLE_NAME, UPDATE_RULE, DELETE_RULE`,
      [configManager.get('database'), tableName]
    );

    const schema: TableSchema = {
      tableName: tableInfo.TABLE_NAME as string,
      tableType: tableInfo.TABLE_TYPE as string,
      engine: tableInfo.ENGINE as string,
      tableCollation: tableInfo.TABLE_COLLATION as string,
      tableComment: tableInfo.TABLE_COMMENT as string,
      columns: (Array.isArray(columns) ? columns : []).map((col: Record<string, unknown>) => ({
        name: col.COLUMN_NAME as string,
        dataType: col.DATA_TYPE as string,
        columnType: col.COLUMN_TYPE as string,
        isNullable: col.IS_NULLABLE === 'YES',
        defaultValue: col.COLUMN_DEFAULT as string | null,
        isKey: col.COLUMN_KEY === 'PRI' || col.COLUMN_KEY === 'UNI',
        extra: col.EXTRA as string,
        columnComment: col.COLUMN_COMMENT as string,
      })),
      indexes: (Array.isArray(indexes) ? indexes : []).map((idx: Record<string, unknown>) => ({
        name: idx.INDEX_NAME as string,
        unique: idx.NON_UNIQUE === 0,
        columns: (idx.COLUMNS as string).split(','),
        comment: idx.INDEX_COMMENT as string,
      })),
      foreignKeys: (Array.isArray(foreignKeys) ? foreignKeys : []).map((fk: Record<string, unknown>) => ({
        name: fk.CONSTRAINT_NAME as string,
        columns: (fk.COLUMNS as string).split(','),
        referencedTable: fk.REFERENCED_TABLE_NAME as string,
        referencedColumns: (fk.REFERENCED_COLUMNS as string).split(','),
        updateRule: fk.UPDATE_RULE as string,
        deleteRule: fk.DELETE_RULE as string,
      })),
    };

    // 缓存表结构
    if (configManager.get('cacheEnabled')) {
      this.cache.set(cacheKey, schema);
    }

    return schema;
  }

  // 获取数据库信息
  async getDatabaseInfo(): Promise<DatabaseInfo> {
    const cacheKey = `database:${configManager.get('database')}`;
    const cached = this.cache.get<DatabaseInfo>(cacheKey);

    if (cached) {
      logger.debug('从缓存获取数据库信息');
      return cached;
    }

    // 获取数据库基本信息
    const [databases] = await mysqlClient.query<unknown[]>(
      `SELECT DEFAULT_CHARACTER_SET_NAME, DEFAULT_COLLATION_NAME
       FROM information_schema.SCHEMATA
       WHERE SCHEMA_NAME = ?`,
      [configManager.get('database')]
    );

    const dbInfo = Array.isArray(databases) && databases.length > 0
      ? databases[0] as Record<string, unknown>
      : { DEFAULT_CHARACTER_SET_NAME: 'utf8mb4', DEFAULT_COLLATION_NAME: 'utf8mb4_general_ci' };

    // 获取表列表
    const [tables] = await mysqlClient.query<unknown[]>(
      `SELECT TABLE_NAME, TABLE_TYPE, ENGINE, TABLE_ROWS, DATA_LENGTH, TABLE_COMMENT
       FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = ?
       ORDER BY TABLE_NAME`,
      [configManager.get('database')]
    );

    const info: DatabaseInfo = {
      name: configManager.get('database'),
      charset: dbInfo.DEFAULT_CHARACTER_SET_NAME as string,
      collation: dbInfo.DEFAULT_COLLATION_NAME as string,
      tables: (Array.isArray(tables) ? tables : []).map((table: Record<string, unknown>) => ({
        name: table.TABLE_NAME as string,
        type: table.TABLE_TYPE as string,
        engine: table.ENGINE as string,
        rows: Number(table.TABLE_ROWS) || 0,
        dataLength: Number(table.DATA_LENGTH) || 0,
        comment: table.TABLE_COMMENT as string,
      })),
    };

    // 缓存数据库信息
    if (configManager.get('cacheEnabled')) {
      this.cache.set(cacheKey, info, 60000); // 1分钟缓存
    }

    return info;
  }

  // 获取表列表
  async getTables(): Promise<TableInfo[]> {
    const [tables] = await mysqlClient.query<unknown[]>(
      `SELECT TABLE_NAME, TABLE_TYPE, ENGINE, TABLE_ROWS, DATA_LENGTH, TABLE_COMMENT
       FROM information_schema.TABLES
       WHERE TABLE_SCHEMA = ?
       ORDER BY TABLE_NAME`,
      [configManager.get('database')]
    );

    return (Array.isArray(tables) ? tables : []).map((table: Record<string, unknown>) => ({
      name: table.TABLE_NAME as string,
      type: table.TABLE_TYPE as string,
      engine: table.ENGINE as string,
      rows: Number(table.TABLE_ROWS) || 0,
      dataLength: Number(table.DATA_LENGTH) || 0,
      comment: table.TABLE_COMMENT as string,
    }));
  }

  // 插入数据
  async insert(table: string, data: Record<string, unknown>): Promise<ExecuteResult> {
    const columns = Object.keys(data);
    const values = Object.values(data);
    const placeholders = columns.map(() => '?').join(', ');

    const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`;

    // 清除表结构缓存
    this.cache.delete(`schema:${table}`);

    return this.execute(sql, values);
  }

  // 批量插入数据
  async batchInsert(table: string, dataArray: Record<string, unknown>[]): Promise<ExecuteResult> {
    if (dataArray.length === 0) {
      return {
        command: 'INSERT',
        affectedRows: 0,
        insertId: 0,
        changedRows: 0,
        warningCount: 0,
      };
    }

    const columns = Object.keys(dataArray[0]);
    const values: unknown[] = [];
    const valuePlaceholders = dataArray
      .map(row => {
        const rowValues = columns.map(col => row[col]);
        values.push(...rowValues);
        return `(${columns.map(() => '?').join(', ')})`;
      })
      .join(', ');

    const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES ${valuePlaceholders}`;

    // 清除表结构缓存
    this.cache.delete(`schema:${table}`);

    return this.execute(sql, values);
  }

  // 更新数据
  async update(
    table: string,
    data: Record<string, unknown>,
    condition: string,
    conditionParams: unknown[]
  ): Promise<ExecuteResult> {
    const setClauses = Object.keys(data).map(col => `${col} = ?`);
    const values = [...Object.values(data), ...conditionParams];

    const sql = `UPDATE ${table} SET ${setClauses.join(', ')} WHERE ${condition}`;

    // 清除表结构缓存
    this.cache.delete(`schema:${table}`);

    return this.execute(sql, values);
  }

  // 删除数据
  async delete(table: string, condition: string, params: unknown[]): Promise<ExecuteResult> {
    const sql = `DELETE FROM ${table} WHERE ${condition}`;

    // 清除表结构缓存
    this.cache.delete(`schema:${table}`);

    return this.execute(sql, params);
  }

  // 清除缓存
  clearCache(): void {
    this.cache.clear();
  }

  // 获取缓存统计
  getCacheStats(): { size: number; keys: string[] } {
    return this.cache.getStats();
  }
}

export const mysqlQuery = new MySQLQuery();
