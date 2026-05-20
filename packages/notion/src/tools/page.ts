import { z } from 'zod';
import { pageApi } from '../api/page';
import { logger } from '../utils/logger';
import { ToolDefinition, ToolHandler } from '../types';

const CreatePageSchema = z.object({
  parentType: z.enum(['database_id', 'page_id']),
  parentId: z.string().min(1),
  properties: z.record(z.any()).optional(),
  content: z.string().optional(),
  iconEmoji: z.string().optional(),
  coverUrl: z.string().url().optional(),
});

const GetPageSchema = z.object({
  pageId: z.string().min(1),
});

const UpdatePageSchema = z.object({
  pageId: z.string().min(1),
  properties: z.record(z.any()),
});

const ArchivePageSchema = z.object({
  pageId: z.string().min(1),
});

const GetPageBlocksSchema = z.object({
  pageId: z.string().min(1),
  startCursor: z.string().optional(),
  pageSize: z.number().int().positive().max(100).optional(),
});

const AppendBlocksSchema = z.object({
  pageId: z.string().min(1),
  blocks: z.array(z.object({
    type: z.string(),
  })).min(1),
});

const DeleteBlockSchema = z.object({
  blockId: z.string().min(1),
});

export class PageTools implements ToolHandler {
  getTools(): ToolDefinition[] {
    return [
      {
        name: 'notion_page_create',
        description: '创建 Notion 页面',
        inputSchema: {
          type: 'object',
          properties: {
            parentType: {
              type: 'string',
              enum: ['database_id', 'page_id'],
              description: '父级类型',
            },
            parentId: {
              type: 'string',
              description: '父级 ID（数据库或页面 ID）',
            },
            properties: {
              type: 'object',
              description: '页面属性',
            },
            content: {
              type: 'string',
              description: '页面初始内容',
            },
            iconEmoji: {
              type: 'string',
              description: '页面图标 Emoji',
            },
            coverUrl: {
              type: 'string',
              description: '页面封面图片 URL',
            },
          },
          required: ['parentType', 'parentId'],
        },
      },
      {
        name: 'notion_page_get',
        description: '获取 Notion 页面详情',
        inputSchema: {
          type: 'object',
          properties: {
            pageId: {
              type: 'string',
              description: '页面 ID',
            },
          },
          required: ['pageId'],
        },
      },
      {
        name: 'notion_page_update',
        description: '更新 Notion 页面属性',
        inputSchema: {
          type: 'object',
          properties: {
            pageId: {
              type: 'string',
              description: '页面 ID',
            },
            properties: {
              type: 'object',
              description: '要更新的页面属性',
            },
          },
          required: ['pageId', 'properties'],
        },
      },
      {
        name: 'notion_page_archive',
        description: '归档（删除）Notion 页面',
        inputSchema: {
          type: 'object',
          properties: {
            pageId: {
              type: 'string',
              description: '页面 ID',
            },
          },
          required: ['pageId'],
        },
      },
      {
        name: 'notion_page_blocks_get',
        description: '获取 Notion 页面的所有块',
        inputSchema: {
          type: 'object',
          properties: {
            pageId: {
              type: 'string',
              description: '页面 ID',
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
          required: ['pageId'],
        },
      },
      {
        name: 'notion_page_blocks_append',
        description: '向 Notion 页面追加块',
        inputSchema: {
          type: 'object',
          properties: {
            pageId: {
              type: 'string',
              description: '页面 ID',
            },
            blocks: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: {
                    type: 'string',
                    description: '块类型（如 paragraph, heading_1, heading_2 等）',
                  },
                  [Symbol.for('description')]: {
                    type: 'string',
                    description: '块内容根据类型不同而不同',
                  },
                },
                required: ['type'],
              },
              description: '要追加的块数组',
            },
          },
          required: ['pageId', 'blocks'],
        },
      },
      {
        name: 'notion_block_get',
        description: '获取单个块详情',
        inputSchema: {
          type: 'object',
          properties: {
            blockId: {
              type: 'string',
              description: '块 ID',
            },
          },
          required: ['blockId'],
        },
      },
      {
        name: 'notion_block_delete',
        description: '删除单个块',
        inputSchema: {
          type: 'object',
          properties: {
            blockId: {
              type: 'string',
              description: '块 ID',
            },
          },
          required: ['blockId'],
        },
      },
    ];
  }

  async handleToolCall(name: string, args: Record<string, unknown>): Promise<unknown> {
    logger.info(`调用页面工具: ${name}`, { args });

    switch (name) {
      case 'notion_page_create':
        return this.createPage(args);
      case 'notion_page_get':
        return this.getPage(args);
      case 'notion_page_update':
        return this.updatePage(args);
      case 'notion_page_archive':
        return this.archivePage(args);
      case 'notion_page_blocks_get':
        return this.getPageBlocks(args);
      case 'notion_page_blocks_append':
        return this.appendBlocks(args);
      case 'notion_block_get':
        return this.getBlock(args);
      case 'notion_block_delete':
        return this.deleteBlock(args);
      default:
        throw new Error(`未知的页面工具: ${name}`);
    }
  }

  private async createPage(args: Record<string, unknown>): Promise<unknown> {
    const request = CreatePageSchema.parse(args);
    const { parentType, parentId, properties, content, iconEmoji, coverUrl } = request;

    const createRequest: any = {
      parent: {
        type: parentType,
        [parentType === 'database_id' ? 'database_id' : 'page_id']: parentId,
      },
    };

    if (properties) {
      createRequest.properties = properties;
    }

    if (content) {
      createRequest.children = [
        {
          object: 'block',
          type: 'paragraph',
          paragraph: {
            rich_text: [
              {
                type: 'text',
                text: {
                  content,
                },
              },
            ],
          },
        },
      ];
    }

    if (iconEmoji) {
      createRequest.icon = {
        type: 'emoji',
        emoji: iconEmoji,
      };
    }

    if (coverUrl) {
      createRequest.cover = {
        type: 'external',
        external: {
          url: coverUrl,
        },
      };
    }

    return pageApi.createPage(createRequest);
  }

  private async getPage(args: Record<string, unknown>): Promise<unknown> {
    const request = GetPageSchema.parse(args);
    return pageApi.getPage(request.pageId);
  }

  private async updatePage(args: Record<string, unknown>): Promise<unknown> {
    const request = UpdatePageSchema.parse(args);
    return pageApi.updatePage(request.pageId, request.properties);
  }

  private async archivePage(args: Record<string, unknown>): Promise<unknown> {
    const request = ArchivePageSchema.parse(args);
    return pageApi.archivePage(request.pageId);
  }

  private async getPageBlocks(args: Record<string, unknown>): Promise<unknown> {
    const request = GetPageBlocksSchema.parse(args);
    const { pageId, startCursor, pageSize } = request;

    const params: any = {};
    if (startCursor) params.start_cursor = startCursor;
    if (pageSize) params.page_size = pageSize;

    return pageApi.getPageBlocks(pageId, Object.keys(params).length > 0 ? params : undefined);
  }

  private async appendBlocks(args: Record<string, unknown>): Promise<unknown> {
    const request = AppendBlocksSchema.parse(args);
    const { pageId, blocks } = request;

    const formattedBlocks = blocks.map((block: any) => {
      const blockType = block.type;
      const formattedBlock: any = {
        object: 'block',
        type: blockType,
      };

      // 根据块类型添加内容
      if (block[blockType]) {
        formattedBlock[blockType] = block[blockType];
      } else if (block.content) {
        // 如果提供了 content 字段，转换为 rich_text 格式
        formattedBlock[blockType] = {
          rich_text: [
            {
              type: 'text',
              text: {
                content: block.content,
              },
            },
          ],
        };
      }

      return formattedBlock;
    });

    return pageApi.appendBlocks({
      block_id: pageId,
      children: formattedBlocks,
    });
  }

  private async getBlock(args: Record<string, unknown>): Promise<unknown> {
    const request = z.object({ blockId: z.string().min(1) }).parse(args);
    return pageApi.getBlock(request.blockId);
  }

  private async deleteBlock(args: Record<string, unknown>): Promise<unknown> {
    const request = DeleteBlockSchema.parse(args);
    return pageApi.deleteBlock(request.blockId);
  }
}
