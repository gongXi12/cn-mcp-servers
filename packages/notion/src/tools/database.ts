import { z } from 'zod';
import { databaseApi } from '../api/database';
import { logger } from '../utils/logger';
import { ToolDefinition, ToolHandler } from '../types';

const CreateDatabaseSchema = z.object({
  parentType: z.enum(['page_id', 'workspace']),
  parentId: z.string().min(1).optional(),
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  properties: z.record(z.any()).optional(),
  isInline: z.boolean().optional(),
});

const GetDatabaseSchema = z.object({
  databaseId: z.string().min(1),
});

const QueryDatabaseSchema = z.object({
  databaseId: z.string().min(1),
  filter: z.any().optional(),
  sorts: z.array(z.object({
    property: z.string().optional(),
    direction: z.enum(['ascending', 'descending']),
  })).optional(),
  startCursor: z.string().optional(),
  pageSize: z.number().int().positive().max(100).optional(),
});

const UpdateDatabaseSchema = z.object({
  databaseId: z.string().min(1),
  title: z.string().optional(),
  description: z.string().optional(),
  properties: z.record(z.any()).optional(),
});

export class DatabaseTools implements ToolHandler {
  getTools(): ToolDefinition[] {
    return [
      {
        name: 'notion_database_create',
        description: '创建 Notion 数据库',
        inputSchema: {
          type: 'object',
          properties: {
            parentType: {
              type: 'string',
              enum: ['page_id', 'workspace'],
              description: '父级类型',
            },
            parentId: {
              type: 'string',
              description: '父级页面 ID（当 parentType 为 page_id 时必填）',
            },
            title: {
              type: 'string',
              description: '数据库标题',
            },
            description: {
              type: 'string',
              description: '数据库描述',
            },
            properties: {
              type: 'object',
              description: '数据库属性定义',
            },
            isInline: {
              type: 'boolean',
              description: '是否为内联数据库',
            },
          },
          required: ['parentType'],
        },
      },
      {
        name: 'notion_database_get',
        description: '获取 Notion 数据库详情',
        inputSchema: {
          type: 'object',
          properties: {
            databaseId: {
              type: 'string',
              description: '数据库 ID',
            },
          },
          required: ['databaseId'],
        },
      },
      {
        name: 'notion_database_query',
        description: '查询 Notion 数据库内容',
        inputSchema: {
          type: 'object',
          properties: {
            databaseId: {
              type: 'string',
              description: '数据库 ID',
            },
            filter: {
              type: 'object',
              description: '查询过滤条件',
            },
            sorts: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  property: {
                    type: 'string',
                    description: '排序属性名称',
                  },
                  direction: {
                    type: 'string',
                    enum: ['ascending', 'descending'],
                    description: '排序方向',
                  },
                },
                required: ['direction'],
              },
              description: '排序条件',
            },
            startCursor: {
              type: 'string',
              description: '分页起始游标',
            },
            pageSize: {
              type: 'number',
              description: '每页数量（最大 100）',
            },
          },
          required: ['databaseId'],
        },
      },
      {
        name: 'notion_database_update',
        description: '更新 Notion 数据库',
        inputSchema: {
          type: 'object',
          properties: {
            databaseId: {
              type: 'string',
              description: '数据库 ID',
            },
            title: {
              type: 'string',
              description: '新的数据库标题',
            },
            description: {
              type: 'string',
              description: '新的数据库描述',
            },
            properties: {
              type: 'object',
              description: '更新的属性定义',
            },
          },
          required: ['databaseId'],
        },
      },
    ];
  }

  async handleToolCall(name: string, args: Record<string, unknown>): Promise<unknown> {
    logger.info(`调用数据库工具: ${name}`, { args });

    switch (name) {
      case 'notion_database_create':
        return this.createDatabase(args);
      case 'notion_database_get':
        return this.getDatabase(args);
      case 'notion_database_query':
        return this.queryDatabase(args);
      case 'notion_database_update':
        return this.updateDatabase(args);
      default:
        throw new Error(`未知的数据库工具: ${name}`);
    }
  }

  private async createDatabase(args: Record<string, unknown>): Promise<unknown> {
    const request = CreateDatabaseSchema.parse(args);
    const { parentType, parentId, title, description, properties, isInline } = request;

    const createRequest: any = {
      parent: {
        type: parentType,
      },
    };

    if (parentType === 'page_id' && parentId) {
      createRequest.parent.page_id = parentId;
    } else if (parentType === 'workspace') {
      createRequest.parent.workspace = true;
    }

    if (title) {
      createRequest.title = [{ type: 'text', text: { content: title } }];
    }

    if (description) {
      createRequest.description = [{ type: 'text', text: { content: description } }];
    }

    if (properties) {
      createRequest.properties = properties;
    }

    if (isInline !== undefined) {
      createRequest.is_inline = isInline;
    }

    return databaseApi.createDatabase(createRequest);
  }

  private async getDatabase(args: Record<string, unknown>): Promise<unknown> {
    const request = GetDatabaseSchema.parse(args);
    return databaseApi.getDatabase(request.databaseId);
  }

  private async queryDatabase(args: Record<string, unknown>): Promise<unknown> {
    const request = QueryDatabaseSchema.parse(args);
    const { databaseId, filter, sorts, startCursor, pageSize } = request;

    const queryRequest: any = {};
    if (filter) queryRequest.filter = filter;
    if (sorts) {
      queryRequest.sorts = sorts.map(s => ({
        property: s.property,
        direction: s.direction,
      }));
    }
    if (startCursor) queryRequest.start_cursor = startCursor;
    if (pageSize) queryRequest.page_size = pageSize;

    return databaseApi.queryDatabase(databaseId, queryRequest);
  }

  private async updateDatabase(args: Record<string, unknown>): Promise<unknown> {
    const request = UpdateDatabaseSchema.parse(args);
    const { databaseId, title, description, properties } = request;

    const updateRequest: any = {};

    if (title) {
      updateRequest.title = [{ type: 'text', text: { content: title } }];
    }

    if (description) {
      updateRequest.description = [{ type: 'text', text: { content: description } }];
    }

    if (properties) {
      updateRequest.properties = properties;
    }

    return databaseApi.updateDatabase(databaseId, updateRequest);
  }
}
