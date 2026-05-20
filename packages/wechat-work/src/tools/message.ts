import { z } from 'zod';
import { messageApi } from '../api/message';
import { logger } from '../utils/logger';
import { ToolDefinition, ToolHandler } from '../types';

const SendMessageSchema = z.object({
  toUser: z.string().optional(),
  toParty: z.string().optional(),
  toTag: z.string().optional(),
  agentId: z.string().optional(),
  msgType: z.enum(['text', 'image', 'voice', 'video', 'file', 'textcard', 'news', 'mpnews', 'markdown']),
  content: z.string().min(1),
  safe: z.number().min(0).max(1).optional(),
  enableIdTrans: z.number().min(0).max(1).optional(),
  enableDuplicateCheck: z.number().min(0).max(1).optional(),
  duplicateCheckInterval: z.number().positive().optional(),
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
        name: 'wechat_work_message_send',
        description: '发送企业微信消息',
        inputSchema: {
          type: 'object',
          properties: {
            toUser: {
              type: 'string',
              description: '指定接收消息的成员，多个接收者用"|"分隔，最多支持1000个',
            },
            toParty: {
              type: 'string',
              description: '指定接收消息的部门，多个部门用"|"分隔，最多支持100个',
            },
            toTag: {
              type: 'string',
              description: '指定接收消息的标签，多个标签用"|"分隔',
            },
            agentId: {
              type: 'string',
              description: '企业应用的 id，如果不传则使用默认应用',
            },
            msgType: {
              type: 'string',
              enum: ['text', 'image', 'voice', 'video', 'file', 'textcard', 'news', 'mpnews', 'markdown'],
              description: '消息类型',
            },
            content: {
              type: 'string',
              description: '消息内容。对于 text 和 markdown 类型为文本，对于其他类型为 JSON 字符串',
            },
            safe: {
              type: 'number',
              description: '表示是否是保密消息，0 表示可对外分享，1 表示不能分享',
            },
            enableIdTrans: {
              type: 'number',
              description: '表示是否开启id转译，0 表示不转译，1 表示转译',
            },
            enableDuplicateCheck: {
              type: 'number',
              description: '表示是否开启重复消息检查，0 表示不开启，1 表示开启',
            },
            duplicateCheckInterval: {
              type: 'number',
              description: '表示是否重复消息检查的时间间隔，默认为1800秒',
            },
          },
          required: ['msgType', 'content'],
        },
      },
      {
        name: 'wechat_work_message_get',
        description: '获取企业微信消息详情',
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
        name: 'wechat_work_message_recall',
        description: '撤回企业微信消息',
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
      case 'wechat_work_message_send':
        return this.sendMessage(args);
      case 'wechat_work_message_get':
        return this.getMessage(args);
      case 'wechat_work_message_recall':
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
