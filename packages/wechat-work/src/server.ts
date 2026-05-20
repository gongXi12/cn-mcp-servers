import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { configManager } from './config';
import { logger } from './utils/logger';
import { MessageTools } from './tools/message';

export class WechatWorkMCPServer {
  private server: Server;
  private messageTools: MessageTools;

  constructor() {
    this.server = new Server(
      {
        name: 'wechat-work-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.messageTools = new MessageTools();
    this.setupHandlers();
  }

  private setupHandlers(): void {
    // 列出所有可用工具
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          ...this.messageTools.getTools(),
        ],
      };
    });

    // 处理工具调用
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        let result: unknown;

        // 根据工具名称分发到对应的处理器
        if (name.startsWith('wechat_work_message_')) {
          result = await this.messageTools.handleToolCall(name, args || {});
        } else {
          throw new Error(`未知的工具: ${name}`);
        }

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : '未知错误';
        logger.error(`工具调用失败: ${name}`, { error: errorMessage });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ error: errorMessage }, null, 2),
            },
          ],
          isError: true,
        };
      }
    });
  }

  async start(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    logger.info('企业微信 MCP Server 已启动');
  }
}
