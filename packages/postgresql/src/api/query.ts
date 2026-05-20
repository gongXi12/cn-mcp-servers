import { postgresClient } from './client';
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

export class PostgreSQLQuery {
  private cache: CacheManager;

  constructor() {
    const config = configManager.getConfig();
    this.cache = new CacheManager(config.cacheTtl);
  }

  // 执行 SQL 查询
  async query(sql: string, params?: unknown[]): Promise<QueryResult> {
    const result = await postgresClient.query<{ rows: unknown[]; fields: unknown[] }>(sql, params);

    return {
      rows: result.rows as Record<string, unknown>[],
      fields: result.fields as QueryResult['fields'],
    };
  }

  // 执行 SQL 语句（INSERT、UPDATE、DELETE）
  async execute(sql: string, params?: unknown[]): Promise<ExecuteResult> {
    const result = await postgresClient.execute(sql, params);

    return {
      command: result.command || '',
      rowCount: result.rowCount || 0,
    };
  }

  // 获取表结构信息
  async getTableSchema(tableName: string, schemaName: string = 'public'): Promise<TableSchema> {
    const cacheKey = `schema:${schemaName}.${tableName}`;
    const cached = this.cache.get<TableSchema>(cacheKey);

    if (cached) {
      logger.debug('从缓存获取表结构', { tableName, schemaName });
      return cached;
    }

    // 获取表基本信息
    const tableResult = await postgresClient.query<unknown[]>(
      `SELECT c.relname AS table_name,
              n.nspname AS schema_name,
              CASE c.relkind
                WHEN 'r' THEN 'table'
                WHEN 'v' THEN 'view'
                WHEN 'm' THEN 'materialized view'
                ELSE c.relkind::text
              END AS table_type,
              obj_description(c.oid) AS table_comment
       FROM pg_class c
       JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE n.nspname = $1 AND c.relname = $2`,
      [schemaName, tableName]
    );

    const tableInfo = Array.isArray(tableResult) && tableResult.length > 0
      ? tableResult[0] as Record<string, unknown>
      : null;

    if (!tableInfo) {
      throw new Error(`表 '${schemaName}.${tableName}' 不存在`);
    }

    // 获取列信息
    const columnsResult = await postgresClient.query<unknown[]>(
      `SELECT a.attname AS column_name,
              t.typname AS data_type,
              pg_catalog.format_type(a.atttypid, a.atttypmod) AS column_type,
              a.attnotnull AS is_not_null,
              pg_catalog.pg_get_expr(d.adbin, d.adrelid) AS column_default,
              a.attnum AS ordinal_position,
              col_description(a.attrelid, a.attnum) AS column_comment,
              CASE WHEN EXISTS (
                SELECT 1 FROM pg_constraint con
                JOIN pg_attribute attr ON attr.attrelid = con.conrelid AND attr.attnum = ANY(con.conkey)
                WHERE con.conrelid = a.attrelid AND con.contype = 'p' AND attr.attname = a.attname
              ) THEN true ELSE false END AS is_primary_key,
              a.attlen AS max_length,
              CASE WHEN a.atttypid IN (1700, 1701) THEN a.atttypmod >> 16 ELSE NULL END AS numeric_precision,
              CASE WHEN a.atttypid IN (1700, 1701) THEN (a.atttypmod - ((a.atttypmod >> 16) << 16)) & 65535 ELSE NULL END AS numeric_scale
       FROM pg_attribute a
       JOIN pg_class c ON c.oid = a.attrelid
       JOIN pg_namespace n ON n.oid = c.relnamespace
       JOIN pg_type t ON t.oid = a.atttypid
       LEFT JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
       WHERE n.nspname = $1 AND c.relname = $2 AND a.attnum > 0 AND NOT a.attisdropped
       ORDER BY a.attnum`,
      [schemaName, tableName]
    );

    // 获取索引信息
    const indexesResult = await postgresClient.query<unknown[]>(
      `SELECT i.relname AS index_name,
              ix.indisunique AS is_unique,
              ix.indisprimary AS is_primary,
              am.amname AS index_type,
              array_agg(a.attname ORDER BY array_position(ix.indkey, a.attnum)) AS columns
       FROM pg_index ix
       JOIN pg_class i ON i.oid = ix.indexrelid
       JOIN pg_class t ON t.oid = ix.indrelid
       JOIN pg_namespace n ON n.oid = t.relnamespace
       JOIN pg_am am ON am.oid = i.relam
       JOIN pg_attribute a ON a.attrelid = t.oid AND a.attnum = ANY(ix.indkey)
       WHERE n.nspname = $1 AND t.relname = $2
       GROUP BY i.relname, ix.indisunique, ix.indisprimary, am.amname`,
      [schemaName, tableName]
    );

    // 获取外键信息
    const foreignKeysResult = await postgresClient.query<unknown[]>(
      `SELECT con.conname AS constraint_name,
              array_agg(att.attname ORDER BY u.n) AS columns,
              ref_c.relname AS referenced_table,
              array_agg(ref_att.attname ORDER BY u.n) AS referenced_columns,
              con.confupdtype AS update_rule,
              con.confdeltype AS delete_rule
       FROM pg_constraint con
       JOIN pg_class t ON t.oid = con.conrelid
       JOIN pg_namespace n ON n.oid = t.relnamespace
       JOIN LATERAL unnest(con.conkey) WITH ORDINALITY AS u(attnum, n)
       JOIN pg_attribute att ON att.attrelid = t.oid AND att.attnum = u.attnum
       JOIN pg_class ref_c ON ref_c.oid = con.confrelid
       JOIN LATERAL unnest(con.confkey) WITH ORDINALITY AS ref_u(attnum, n)
       JOIN pg_attribute ref_att ON ref_att.attrelid = ref_c.oid AND ref_att.attnum = ref_u.attnum
       WHERE con.contype = 'f' AND n.nspname = $1 AND t.relname = $2
       GROUP BY con.conname, ref_c.relname, con.confupdtype, con.confdeltype`,
      [schemaName, tableName]
    );

    const schema: TableSchema = {
      tableName: tableInfo.table_name as string,
      tableType: tableInfo.table_type as string,
      schemaName: tableInfo.schema_name as string,
      hasPrimaryKey: (columnsResult as Record<string, unknown>[]).some(
        (col) => col.is_primary_key === true
      ),
      columns: ((Array.isArray(columnsResult) ? columnsResult : []) as Record<string, unknown>[]).map((col) => ({
        name: col.column_name as string,
        dataType: col.data_type as string,
        udtName: col.data_type as string,
        columnType: col.column_type as string,
        isNullable: !col.is_not_null,
        defaultValue: col.column_default as string | null,
        isPrimaryKey: col.is_primary_key as boolean,
        isUnique: false, // 会在后续通过索引信息补充
        maxLength: col.max_length as number | null,
        numericPrecision: col.numeric_precision as number | null,
        numericScale: col.numeric_scale as number | null,
        columnComment: (col.column_comment as string) || '',
      })),
      indexes: ((Array.isArray(indexesResult) ? indexesResult : []) as Record<string, unknown>[]).map((idx) => ({
        name: idx.index_name as string,
        unique: idx.is_unique as boolean,
        columns: idx.columns as string[],
        indexType: idx.index_type as string,
      })),
      foreignKeys: ((Array.isArray(foreignKeysResult) ? foreignKeysResult : []) as Record<string, unknown>[]).map((fk) => ({
        name: fk.constraint_name as string,
        columns: fk.columns as string[],
        referencedTable: fk.referenced_table as string,
        referencedColumns: fk.referenced_columns as string[],
        updateRule: this.mapForeignKeyRule(fk.update_rule as string),
        deleteRule: this.mapForeignKeyRule(fk.delete_rule as string),
      })),
    };

    // 标记唯一索引对应的列
    for (const index of schema.indexes) {
      if (index.unique) {
        for (const colName of index.columns) {
          const col = schema.columns.find((c) => c.name === colName);
          if (col) {
            col.isUnique = true;
          }
        }
      }
    }

    // 缓存表结构
    if (configManager.get('cacheEnabled')) {
      this.cache.set(cacheKey, schema);
    }

    return schema;
  }

  // 映射外键规则
  private mapForeignKeyRule(rule: string): string {
    switch (rule) {
      case 'a':
        return 'NO ACTION';
      case 'r':
        return 'RESTRICT';
      case 'c':
        return 'CASCADE';
      case 'n':
        return 'SET NULL';
      case 'd':
        return 'SET DEFAULT';
      default:
        return rule;
    }
  }

  // 获取数据库信息
  async getDatabaseInfo(): Promise<DatabaseInfo> {
    const dbName = configManager.get('database');
    const cacheKey = `database:${dbName}`;
    const cached = this.cache.get<DatabaseInfo>(cacheKey);

    if (cached) {
      logger.debug('从缓存获取数据库信息');
      return cached;
    }

    // 获取数据库基本信息
    const dbResult = await postgresClient.query<unknown[]>(
      `SELECT datname, datcollate, datctype, pg_encoding_to_char(encoding) AS encoding
       FROM pg_database
       WHERE datname = $1`,
      [dbName]
    );

    const dbInfo = Array.isArray(dbResult) && dbResult.length > 0
      ? dbResult[0] as Record<string, unknown>
      : { datname: dbName, datcollate: 'en_US.UTF-8', datctype: 'en_US.UTF-8', encoding: 'UTF8' };

    // 获取表列表
    const tablesResult = await postgresClient.query<unknown[]>(
      `SELECT c.relname AS name,
              CASE c.relkind
                WHEN 'r' THEN 'table'
                WHEN 'v' THEN 'view'
                WHEN 'm' THEN 'materialized view'
                ELSE c.relkind::text
              END AS type,
              n.nspname AS schema_name,
              coalesce(c.reltuples::bigint, 0) AS row_count,
              pg_total_relation_size(c.oid) AS total_size,
              obj_description(c.oid) AS comment
       FROM pg_class c
       JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE n.nspname = 'public'
         AND c.relkind IN ('r', 'v', 'm')
       ORDER BY c.relname`
    );

    const info: DatabaseInfo = {
      name: dbName,
      encoding: dbInfo.encoding as string,
      collation: dbInfo.datcollate as string,
      ctype: dbInfo.datctype as string,
      tables: ((Array.isArray(tablesResult) ? tablesResult : []) as Record<string, unknown>[]).map((table) => ({
        name: table.name as string,
        type: table.type as string,
        schemaName: table.schema_name as string,
        rowCount: Number(table.row_count) || 0,
        tableSize: this.formatBytes(Number(table.total_size) || 0),
        comment: (table.comment as string) || '',
      })),
    };

    // 缓存数据库信息
    if (configManager.get('cacheEnabled')) {
      this.cache.set(cacheKey, info, 60000); // 1分钟缓存
    }

    return info;
  }

  // 获取表列表
  async getTables(schemaName: string = 'public'): Promise<TableInfo[]> {
    const tablesResult = await postgresClient.query<unknown[]>(
      `SELECT c.relname AS name,
              CASE c.relkind
                WHEN 'r' THEN 'table'
                WHEN 'v' THEN 'view'
                WHEN 'm' THEN 'materialized view'
                ELSE c.relkind::text
              END AS type,
              n.nspname AS schema_name,
              coalesce(c.reltuples::bigint, 0) AS row_count,
              pg_total_relation_size(c.oid) AS total_size,
              obj_description(c.oid) AS comment
       FROM pg_class c
       JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE n.nspname = $1
         AND c.relkind IN ('r', 'v', 'm')
       ORDER BY c.relname`,
      [schemaName]
    );

    return ((Array.isArray(tablesResult) ? tablesResult : []) as Record<string, unknown>[]).map((table) => ({
      name: table.name as string,
      type: table.type as string,
      schemaName: table.schema_name as string,
      rowCount: Number(table.row_count) || 0,
      tableSize: this.formatBytes(Number(table.total_size) || 0),
      comment: (table.comment as string) || '',
    }));
  }

  // 格式化字节数
  private formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // 插入数据
  async insert(table: string, data: Record<string, unknown>, schemaName: string = 'public'): Promise<ExecuteResult> {
    const columns = Object.keys(data);
    const values = Object.values(data);
    const placeholders = columns.map((_, i) => `$${i + 1}`);

    const sql = `INSERT INTO ${schemaName}.${table} (${columns.join(', ')}) VALUES (${placeholders.join(', ')}) RETURNING *`;

    // 清除表结构缓存
    this.cache.delete(`schema:${schemaName}.${table}`);

    const result = await postgresClient.execute(sql, values);

    return {
      command: result.command || 'INSERT',
      rowCount: result.rowCount || 0,
    };
  }

  // 批量插入数据
  async batchInsert(table: string, dataArray: Record<string, unknown>[], schemaName: string = 'public'): Promise<ExecuteResult> {
    if (dataArray.length === 0) {
      return {
        command: 'INSERT',
        rowCount: 0,
      };
    }

    const columns = Object.keys(dataArray[0]);
    const values: unknown[] = [];
    let paramIndex = 1;

    const valuePlaceholders = dataArray
      .map(row => {
        const rowPlaceholders = columns.map(() => `$${paramIndex++}`);
        values.push(...columns.map(col => row[col]));
        return `(${rowPlaceholders.join(', ')})`;
      })
      .join(', ');

    const sql = `INSERT INTO ${schemaName}.${table} (${columns.join(', ')}) VALUES ${valuePlaceholders} RETURNING *`;

    // 清除表结构缓存
    this.cache.delete(`schema:${schemaName}.${table}`);

    const result = await postgresClient.execute(sql, values);

    return {
      command: result.command || 'INSERT',
      rowCount: result.rowCount || 0,
    };
  }

  // 更新数据
  async update(
    table: string,
    data: Record<string, unknown>,
    condition: string,
    conditionParams: unknown[],
    schemaName: string = 'public'
  ): Promise<ExecuteResult> {
    const columns = Object.keys(data);
    const dataValues = Object.values(data);
    const setClauses = columns.map((col, i) => `${col} = $${i + 1}`);
    const offset = columns.length;

    const params = [...dataValues, ...conditionParams];
    const conditionPlaceholders = condition.replace(/\?/g, (_match, _offset) => {
      // 将 ? 占位符转换为 $N 格式
      // 注意：这里简化处理，实际使用中应确保条件参数正确
      return '?';
    });

    // 重新构建条件占位符
    let paramIndex = offset + 1;
    let processedCondition = condition;
    const questionMarks = condition.match(/\?/g);
    if (questionMarks) {
      for (let i = 0; i < questionMarks.length; i++) {
        processedCondition = processedCondition.replace('?', `$${paramIndex++}`);
      }
    }

    const sql = `UPDATE ${schemaName}.${table} SET ${setClauses.join(', ')} WHERE ${processedCondition}`;

    // 清除表结构缓存
    this.cache.delete(`schema:${schemaName}.${table}`);

    const result = await postgresClient.execute(sql, params);

    return {
      command: result.command || 'UPDATE',
      rowCount: result.rowCount || 0,
    };
  }

  // 删除数据
  async delete(table: string, condition: string, params: unknown[], schemaName: string = 'public'): Promise<ExecuteResult> {
    // 重新构建条件占位符
    let paramIndex = 1;
    let processedCondition = condition;
    const questionMarks = condition.match(/\?/g);
    if (questionMarks) {
      for (let i = 0; i < questionMarks.length; i++) {
        processedCondition = processedCondition.replace('?', `$${paramIndex++}`);
      }
    }

    const sql = `DELETE FROM ${schemaName}.${table} WHERE ${processedCondition}`;

    // 清除表结构缓存
    this.cache.delete(`schema:${schemaName}.${table}`);

    const result = await postgresClient.execute(sql, params);

    return {
      command: result.command || 'DELETE',
      rowCount: result.rowCount || 0,
    };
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

export const postgresQuery = new PostgreSQLQuery();
