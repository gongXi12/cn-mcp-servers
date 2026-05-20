import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { configManager } from './config';
import { MessageTools } from './tools/message';
import { DocumentTools } from './tools/document';
import { CalendarTools } from './tools/calendar';
import { TaskTools } from './tools/task';

export class FeishuMCPServer {
  private server: Server;
  private messageTools: MessageTools;
  private documentTools: DocumentTools;
  private calendarTools: CalendarTools;
  private taskTools: TaskTools;

  constructor() {
    this.server = new Server(
      {
        name: 'feishu-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.messageTools = new MessageTools();
    this.documentTools = new DocumentTools();
    this.calendarTools = new CalendarTools();
    this.taskTools = new TaskTools();

    this.setupHandlers();
  }

  private setupHandlers(): void {
    // 列出所有可用工具
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          ...this.messageTools.getTools(),
          ...this.documentTools.getTools(),
          ...this.calendarTools.getTools(),
          ...this.taskTools.getTools(),
        ],
      };
    });

    // 处理工具调用
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        let result: unknown;
        const toolArgs = (args ?? {}) as Record<string, unknown>;

        // 根据工具名称分发到对应的处理器
        if (name.startsWith('feishu_message_')) {
          result = await this.messageTools.handleToolCall(name, toolArgs);
        } else if (name.startsWith('feishu_document_')) {
          result = await this.documentTools.handleToolCall(name, toolArgs);
        } else if (name.startsWith('feishu_calendar_')) {
          result = await this.calendarTools.handleToolCall(name, toolArgs);
        } else if (name.startsWith('feishu_task_')) {
          result = await this.taskTools.handleToolCall(name, toolArgs);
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
    console.error('飞书 MCP Server 已启动');
  }
}
