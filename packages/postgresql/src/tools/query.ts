import { z } from 'zod';
import { postgresQuery } from '../api/query';
import { logger } from '../utils/logger';
import { ToolDefinition, ToolHandler } from '../types';

// 查询参数验证
const QuerySchema = z.object({
  sql: z.string().min(1, 'SQL 语句不能为空'),
  params: z.array(z.unknown()).optional(),
});

// 执行参数验证
const ExecuteSchema = z.object({
  sql: z.string().min(1, 'SQL 语句不能为空'),
  params: z.array(z.unknown()).optional(),
});

// 表结构查询参数验证
const GetTableSchemaSchema = z.object({
  tableName: z.string().min(1, '表名不能为空'),
  schemaName: z.string().optional(),
});

// 数据库信息查询参数验证
const GetDatabaseInfoSchema = z.object({});

// 获取表列表参数验证
const GetTablesSchema = z.object({
  schemaName: z.string().optional(),
});

// 插入数据参数验证
const InsertDataSchema = z.object({
  table: z.string().min(1, '表名不能为空'),
  data: z.record(z.unknown()).refine(data => Object.keys(data).length > 0, '数据不能为空'),
  schemaName: z.string().optional(),
});

// 批量插入数据参数验证
const BatchInsertDataSchema = z.object({
  table: z.string().min(1, '表名不能为空'),
  data: z.array(z.record(z.unknown())).min(1, '数据数组不能为空'),
  schemaName: z.string().optional(),
});

// 更新数据参数验证
const UpdateDataSchema = z.object({
  table: z.string().min(1, '表名不能为空'),
  data: z.record(z.unknown()).refine(data => Object.keys(data).length > 0, '更新数据不能为空'),
  condition: z.string().min(1, '条件不能为空'),
  params: z.array(z.unknown()).optional(),
  schemaName: z.string().optional(),
});

// 删除数据参数验证
const DeleteDataSchema = z.object({
  table: z.string().min(1, '表名不能为空'),
  condition: z.string().min(1, '条件不能为空'),
  params: z.array(z.unknown()).optional(),
  schemaName: z.string().optional(),
});

// 清除缓存参数验证
const ClearCacheSchema = z.object({});

// 获取缓存统计参数验证
const GetCacheStatsSchema = z.object({});

export class QueryTools implements ToolHandler {
  getTools(): ToolDefinition[] {
    return [
      {
        name: 'postgres_query',
        description: '执行 SQL 查询语句（SELECT）',
        inputSchema: {
          type: 'object',
          properties: {
            sql: {
              type: 'string',
              description: '要执行的 SQL 查询语句',
            },
            params: {
              type: 'array',
              description: '查询参数（可选）',
              items: {},
            },
          },
          required: ['sql'],
        },
      },
      {
        name: 'postgres_execute',
        description: '执行 SQL 语句（INSERT、UPDATE、DELETE）',
        inputSchema: {
          type: 'object',
          properties: {
            sql: {
              type: 'string',
              description: '要执行的 SQL 语句',
            },
            params: {
              type: 'array',
              description: '语句参数（可选）',
              items: {},
            },
          },
          required: ['sql'],
        },
      },
      {
        name: 'postgres_get_table_schema',
        description: '获取指定表的结构信息，包括列、索引和外键',
        inputSchema: {
          type: 'object',
          properties: {
            tableName: {
              type: 'string',
              description: '要查询的表名',
            },
            schemaName: {
              type: 'string',
              description: 'Schema 名称（默认为 public）',
            },
          },
          required: ['tableName'],
        },
      },
      {
        name: 'postgres_get_database_info',
        description: '获取当前数据库的基本信息和表列表',
        inputSchema: {
          type: 'object',
          properties: {},
          required: [],
        },
      },
      {
        name: 'postgres_get_tables',
        description: '获取数据库中所有表的列表',
        inputSchema: {
          type: 'object',
          properties: {
            schemaName: {
              type: 'string',
              description: 'Schema 名称（默认为 public）',
            },
          },
          required: [],
        },
      },
      {
        name: 'postgres_insert',
        description: '向指定表插入一条数据',
        inputSchema: {
          type: 'object',
          properties: {
            table: {
              type: 'string',
              description: '目标表名',
            },
            data: {
              type: 'object',
              description: '要插入的数据，键为列名，值为列值',
            },
            schemaName: {
              type: 'string',
              description: 'Schema 名称（默认为 public）',
            },
          },
          required: ['table', 'data'],
        },
      },
      {
        name: 'postgres_batch_insert',
        description: '向指定表批量插入多条数据',
        inputSchema: {
          type: 'object',
          properties: {
            table: {
              type: 'string',
              description: '目标表名',
            },
            data: {
              type: 'array',
              description: '要插入的数据数组，每个元素是一个对象',
              items: {
                type: 'object',
              },
            },
            schemaName: {
              type: 'string',
              description: 'Schema 名称（默认为 public）',
            },
          },
          required: ['table', 'data'],
        },
      },
      {
        name: 'postgres_update',
        description: '更新指定表中的数据',
        inputSchema: {
          type: 'object',
          properties: {
            table: {
              type: 'string',
              description: '目标表名',
            },
            data: {
              type: 'object',
              description: '要更新的数据，键为列名，值为新值',
            },
            condition: {
              type: 'string',
              description: 'WHERE 条件表达式（使用 $1, $2... 占位符）',
            },
            params: {
              type: 'array',
              description: '条件参数（可选）',
              items: {},
            },
            schemaName: {
              type: 'string',
              description: 'Schema 名称（默认为 public）',
            },
          },
          required: ['table', 'data', 'condition'],
        },
      },
      {
        name: 'postgres_delete',
        description: '删除指定表中的数据',
        inputSchema: {
          type: 'object',
          properties: {
            table: {
              type: 'string',
              description: '目标表名',
            },
            condition: {
              type: 'string',
              description: 'WHERE 条件表达式（使用 $1, $2... 占位符）',
            },
            params: {
              type: 'array',
              description: '条件参数（可选）',
              items: {},
            },
            schemaName: {
              type: 'string',
              description: 'Schema 名称（默认为 public）',
            },
          },
          required: ['table', 'condition'],
        },
      },
      {
        name: 'postgres_clear_cache',
        description: '清除查询缓存',
        inputSchema: {
          type: 'object',
          properties: {},
          required: [],
        },
      },
      {
        name: 'postgres_get_cache_stats',
        description: '获取缓存统计信息',
        inputSchema: {
          type: 'object',
          properties: {},
          required: [],
        },
      },
    ];
  }

  async handleToolCall(name: string, args: Record<string, unknown>): Promise<unknown> {
    logger.info(`调用 PostgreSQL 工具: ${name}`, { args });

    switch (name) {
      case 'postgres_query':
        return this.query(args);
      case 'postgres_execute':
        return this.execute(args);
      case 'postgres_get_table_schema':
        return this.getTableSchema(args);
      case 'postgres_get_database_info':
        return this.getDatabaseInfo(args);
      case 'postgres_get_tables':
        return this.getTables(args);
      case 'postgres_insert':
        return this.insert(args);
      case 'postgres_batch_insert':
        return this.batchInsert(args);
      case 'postgres_update':
        return this.update(args);
      case 'postgres_delete':
        return this.delete(args);
      case 'postgres_clear_cache':
        return this.clearCache(args);
      case 'postgres_get_cache_stats':
        return this.getCacheStats(args);
      default:
        throw new Error(`未知的 PostgreSQL 工具: ${name}`);
    }
  }

  private async query(args: Record<string, unknown>): Promise<unknown> {
    const request = QuerySchema.parse(args);
    return postgresQuery.query(request.sql, request.params);
  }

  private async execute(args: Record<string, unknown>): Promise<unknown> {
    const request = ExecuteSchema.parse(args);
    return postgresQuery.execute(request.sql, request.params);
  }

  private async getTableSchema(args: Record<string, unknown>): Promise<unknown> {
    const request = GetTableSchemaSchema.parse(args);
    return postgresQuery.getTableSchema(request.tableName, request.schemaName);
  }

  private async getDatabaseInfo(args: Record<string, unknown>): Promise<unknown> {
    GetDatabaseInfoSchema.parse(args);
    return postgresQuery.getDatabaseInfo();
  }

  private async getTables(args: Record<string, unknown>): Promise<unknown> {
    const request = GetTablesSchema.parse(args);
    return postgresQuery.getTables(request.schemaName);
  }

  private async insert(args: Record<string, unknown>): Promise<unknown> {
    const request = InsertDataSchema.parse(args);
    return postgresQuery.insert(request.table, request.data, request.schemaName);
  }

  private async batchInsert(args: Record<string, unknown>): Promise<unknown> {
    const request = BatchInsertDataSchema.parse(args);
    return postgresQuery.batchInsert(request.table, request.data, request.schemaName);
  }

  private async update(args: Record<string, unknown>): Promise<unknown> {
    const request = UpdateDataSchema.parse(args);
    return postgresQuery.update(request.table, request.data, request.condition, request.params || [], request.schemaName);
  }

  private async delete(args: Record<string, unknown>): Promise<unknown> {
    const request = DeleteDataSchema.parse(args);
    return postgresQuery.delete(request.table, request.condition, request.params || [], request.schemaName);
  }

  private async clearCache(args: Record<string, unknown>): Promise<unknown> {
    ClearCacheSchema.parse(args);
    postgresQuery.clearCache();
    return { message: '缓存已清除' };
  }

  private async getCacheStats(args: Record<string, unknown>): Promise<unknown> {
    GetCacheStatsSchema.parse(args);
    return postgresQuery.getCacheStats();
  }
}
