import { z } from 'zod';
import { messageApi } from '../api/message';
import { logger } from '../utils/logger';
import { ToolDefinition, ToolHandler } from '../types';

const SendMessageSchema = z.object({
  receiveIdType: z.enum(['open_id', 'user_id', 'union_id', 'email', 'chat_id']),
  receiveId: z.string().min(1),
  msgType: z.enum(['text', 'post', 'image', 'interactive', 'share_chat', 'share_user']),
  content: z.string().min(1),
  uuid: z.string().optional(),
});

const GetMessageSchema = z.object({
  messageId: z.string().min(1),
});

const ListMessagesSchema = z.object({
  containerId: z.string().min(1),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  pageToken: z.string().optional(),
  pageSize: z.number().int().positive().optional(),
});

const ReplyMessageSchema = z.object({
  messageId: z.string().min(1),
  msgType: z.enum(['text', 'post', 'image', 'interactive', 'share_chat', 'share_user']),
  content: z.string().min(1),
  uuid: z.string().optional(),
});

const UpdateMessageSchema = z.object({
  messageId: z.string().min(1),
  msgType: z.enum(['text', 'post', 'image', 'interactive']),
  content: z.string().min(1),
});

const DeleteMessageSchema = z.object({
  messageId: z.string().min(1),
});

export class MessageTools implements ToolHandler {
  getTools(): ToolDefinition[] {
    return [
      {
        name: 'feishu_message_send',
        description: '发送飞书消息',
        inputSchema: {
          type: 'object',
          properties: {
            receiveIdType: {
              type: 'string',
              enum: ['open_id', 'user_id', 'union_id', 'email', 'chat_id'],
              description: '接收者 ID 类型',
            },
            receiveId: {
              type: 'string',
              description: '接收者 ID',
            },
            msgType: {
              type: 'string',
              enum: ['text', 'post', 'image', 'interactive', 'share_chat', 'share_user'],
              description: '消息类型',
            },
            content: {
              type: 'string',
              description: '消息内容',
            },
            uuid: {
              type: 'string',
              description: '幂等唯一标识',
            },
          },
          required: ['receiveIdType', 'receiveId', 'msgType', 'content'],
        },
      },
      {
        name: 'feishu_message_get',
        description: '获取飞书消息详情',
        inputSchema: {
          type: 'object',
          properties: {
            messageId: {
              type: 'string',
              description: '消息 ID',
            },
          },
          required: ['messageId'],
        },
      },
      {
        name: 'feishu_message_list',
        description: '获取飞书消息列表',
        inputSchema: {
          type: 'object',
          properties: {
            containerId: {
              type: 'string',
              description: '会话 ID',
            },
            startTime: {
              type: 'string',
              description: '开始时间戳（秒）',
            },
            endTime: {
              type: 'string',
              description: '结束时间戳（秒）',
            },
            sortOrder: {
              type: 'string',
              enum: ['asc', 'desc'],
              description: '排序方式',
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
          required: ['containerId'],
        },
      },
      {
        name: 'feishu_message_reply',
        description: '回复飞书消息',
        inputSchema: {
          type: 'object',
          properties: {
            messageId: {
              type: 'string',
              description: '要回复的消息 ID',
            },
            msgType: {
              type: 'string',
              enum: ['text', 'post', 'image', 'interactive', 'share_chat', 'share_user'],
              description: '消息类型',
            },
            content: {
              type: 'string',
              description: '回复内容',
            },
            uuid: {
              type: 'string',
              description: '幂等唯一标识',
            },
          },
          required: ['messageId', 'msgType', 'content'],
        },
      },
      {
        name: 'feishu_message_update',
        description: '更新飞书消息',
        inputSchema: {
          type: 'object',
          properties: {
            messageId: {
              type: 'string',
              description: '消息 ID',
            },
            msgType: {
              type: 'string',
              enum: ['text', 'post', 'image', 'interactive'],
              description: '消息类型',
            },
            content: {
              type: 'string',
              description: '新的消息内容',
            },
          },
          required: ['messageId', 'msgType', 'content'],
        },
      },
      {
        name: 'feishu_message_delete',
        description: '删除飞书消息',
        inputSchema: {
          type: 'object',
          properties: {
            messageId: {
              type: 'string',
              description: '消息 ID',
            },
          },
          required: ['messageId'],
        },
      },
    ];
  }

  async handleToolCall(name: string, args: Record<string, unknown>): Promise<unknown> {
    logger.info(`调用消息工具: ${name}`, { args });

    switch (name) {
      case 'feishu_message_send':
        return this.sendMessage(args);
      case 'feishu_message_get':
        return this.getMessage(args);
      case 'feishu_message_list':
        return this.listMessages(args);
      case 'feishu_message_reply':
        return this.replyMessage(args);
      case 'feishu_message_update':
        return this.updateMessage(args);
      case 'feishu_message_delete':
        return this.deleteMessage(args);
      default:
        throw new Error(`未知的消息工具: ${name}`);
    }
  }

  private async sendMessage(args: Record<string, unknown>): Promise<unknown> {
    const request = SendMessageSchema.parse(args);
    return messageApi.sendMessage(request);
  }

  private async getMessage(args: Record<string, unknown>): Promise<unknown> {
    const request = GetMessageSchema.parse(args);
    return messageApi.getMessage(request);
  }

  private async listMessages(args: Record<string, unknown>): Promise<unknown> {
    const request = ListMessagesSchema.parse(args);
    return messageApi.listMessages({
      ...request,
      containerIdType: 'chat',
    });
  }

  private async replyMessage(args: Record<string, unknown>): Promise<unknown> {
    const request = ReplyMessageSchema.parse(args);
    return messageApi.replyMessage(request);
  }

  private async updateMessage(args: Record<string, unknown>): Promise<unknown> {
    const request = UpdateMessageSchema.parse(args);
    return messageApi.updateMessage(request);
  }

  private async deleteMessage(args: Record<string, unknown>): Promise<unknown> {
    const request = DeleteMessageSchema.parse(args);
    return messageApi.deleteMessage(request);
  }
}
