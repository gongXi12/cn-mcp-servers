import { z } from 'zod';
import { documentApi } from '../api/document';
import { logger } from '../utils/logger';
import { ToolDefinition, ToolHandler } from '../types';

const CreateDocumentSchema = z.object({
  title: z.string().min(1),
  folderToken: z.string().optional(),
});

const GetDocumentSchema = z.object({
  documentId: z.string().min(1),
});

const ListDocumentsSchema = z.object({
  folderToken: z.string().optional(),
  pageToken: z.string().optional(),
  pageSize: z.number().int().positive().optional(),
});

const UpdateDocumentSchema = z.object({
  documentId: z.string().min(1),
  title: z.string().min(1).optional(),
});

const DeleteDocumentSchema = z.object({
  documentId: z.string().min(1),
});

const GetDocumentContentSchema = z.object({
  documentId: z.string().min(1),
});

const UpdateDocumentContentSchema = z.object({
  documentId: z.string().min(1),
  content: z.string().min(1),
});

export class DocumentTools implements ToolHandler {
  getTools(): ToolDefinition[] {
    return [
      {
        name: 'feishu_document_create',
        description: '创建飞书文档',
        inputSchema: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: '文档标题',
            },
            folderToken: {
              type: 'string',
              description: '文件夹 Token',
            },
          },
          required: ['title'],
        },
      },
      {
        name: 'feishu_document_get',
        description: '获取飞书文档详情',
        inputSchema: {
          type: 'object',
          properties: {
            documentId: {
              type: 'string',
              description: '文档 ID',
            },
          },
          required: ['documentId'],
        },
      },
      {
        name: 'feishu_document_list',
        description: '获取飞书文档列表',
        inputSchema: {
          type: 'object',
          properties: {
            folderToken: {
              type: 'string',
              description: '文件夹 Token',
            },
            pageToken: {
              type: 'string',
              description: '分页标记',
            },
            pageSize: {
              type: 'number',
              description: '每页数量',
            },
          },
        },
      },
      {
        name: 'feishu_document_update',
        description: '更新飞书文档',
        inputSchema: {
          type: 'object',
          properties: {
            documentId: {
              type: 'string',
              description: '文档 ID',
            },
            title: {
              type: 'string',
              description: '新的文档标题',
            },
          },
          required: ['documentId'],
        },
      },
      {
        name: 'feishu_document_delete',
        description: '删除飞书文档',
        inputSchema: {
          type: 'object',
          properties: {
            documentId: {
              type: 'string',
              description: '文档 ID',
            },
          },
          required: ['documentId'],
        },
      },
      {
        name: 'feishu_document_content_get',
        description: '获取飞书文档内容',
        inputSchema: {
          type: 'object',
          properties: {
            documentId: {
              type: 'string',
              description: '文档 ID',
            },
          },
          required: ['documentId'],
        },
      },
      {
        name: 'feishu_document_content_update',
        description: '更新飞书文档内容',
        inputSchema: {
          type: 'object',
          properties: {
            documentId: {
              type: 'string',
              description: '文档 ID',
            },
            content: {
              type: 'string',
              description: '新的文档内容',
            },
          },
          required: ['documentId', 'content'],
        },
      },
    ];
  }

  async handleToolCall(name: string, args: Record<string, unknown>): Promise<unknown> {
    logger.info(`调用文档工具: ${name}`, { args });

    switch (name) {
      case 'feishu_document_create':
        return this.createDocument(args);
      case 'feishu_document_get':
        return this.getDocument(args);
      case 'feishu_document_list':
        return this.listDocuments(args);
      case 'feishu_document_update':
        return this.updateDocument(args);
      case 'feishu_document_delete':
        return this.deleteDocument(args);
      case 'feishu_document_content_get':
        return this.getDocumentContent(args);
      case 'feishu_document_content_update':
        return this.updateDocumentContent(args);
      default:
        throw new Error(`未知的文档工具: ${name}`);
    }
  }

  private async createDocument(args: Record<string, unknown>): Promise<unknown> {
    const request = CreateDocumentSchema.parse(args);
    return documentApi.createDocument(request);
  }

  private async getDocument(args: Record<string, unknown>): Promise<unknown> {
    const request = GetDocumentSchema.parse(args);
    return documentApi.getDocument(request);
  }

  private async listDocuments(args: Record<string, unknown>): Promise<unknown> {
    const request = ListDocumentsSchema.parse(args);
    return documentApi.listDocuments(request);
  }

  private async updateDocument(args: Record<string, unknown>): Promise<unknown> {
    const request = UpdateDocumentSchema.parse(args);
    return documentApi.updateDocument(request);
  }

  private async deleteDocument(args: Record<string, unknown>): Promise<unknown> {
    const request = DeleteDocumentSchema.parse(args);
    return documentApi.deleteDocument(request);
  }

  private async getDocumentContent(args: Record<string, unknown>): Promise<unknown> {
    const request = GetDocumentContentSchema.parse(args);
    return documentApi.getDocumentContent(request);
  }

  private async updateDocumentContent(args: Record<string, unknown>): Promise<unknown> {
    const request = UpdateDocumentContentSchema.parse(args);
    return documentApi.updateDocumentContent(request);
  }
}
