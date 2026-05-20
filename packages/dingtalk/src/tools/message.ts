import { z } from 'zod';
import { messageApi } from '../api/message';
import { logger } from '../utils/logger';
import { ToolDefinition, ToolHandler } from '../types';

const SendMessageSchema = z.object({
  chatId: z.string().min(1),
  msgType: z.enum(['text', 'link', 'markdown', 'actionCard', 'feedCard']),
  content: z.string().min(1),
  at: z.object({
    atUserIds: z.array(z.string()).optional(),
    isAtAll: z.boolean().optional(),
  }).optional(),
});

const GetMessageSchema = z.object({
  messageId: z.string().min(1),
});

const RecallMessageSchema = z.object({
  messageId: z.string().min(1),
});

export class MessageTools implements ToolHandler {
  getTools(): ToolDefinition[] {
    return [
      {
        name: 'dingtalk_message_send',
        description: '发送钉钉机器人消息',
        inputSchema: {
          type: 'object',
          properties: {
            chatId: {
              type: 'string',
              description: '群聊的 chatId',
            },
            msgType: {
              type: 'string',
              enum: ['text', 'link', 'markdown', 'actionCard', 'feedCard'],
              description: '消息类型',
            },
            content: {
              type: 'string',
              description: '消息内容。对于 text 类型为纯文本，对于其他类型为 JSON 字符串',
            },
            at: {
              type: 'object',
              description: '@配置',
              properties: {
                atUserIds: {
                  type: 'array',
                  items: { type: 'string' },
                  description: '被 @ 的用户 userId 列表',
                },
                isAtAll: {
                  type: 'boolean',
                  description: '是否 @ 全体成员',
                },
              },
            },
          },
          required: ['chatId', 'msgType', 'content'],
        },
      },
      {
        name: 'dingtalk_message_get',
        description: '获取钉钉机器人消息详情',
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
        name: 'dingtalk_message_recall',
        description: '撤回钉钉机器人消息',
        inputSchema: {
          type: 'object',
          properties: {
            messageId: {
              type: 'string',
              description: '要撤回的消息 ID',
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
      case 'dingtalk_message_send':
        return this.sendMessage(args);
      case 'dingtalk_message_get':
        return this.getMessage(args);
      case 'dingtalk_message_recall':
        return this.recallMessage(args);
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

  private async recallMessage(args: Record<string, unknown>): Promise<unknown> {
    const request = RecallMessageSchema.parse(args);
    return messageApi.recallMessage(request);
  }
}
