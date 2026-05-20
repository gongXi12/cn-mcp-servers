import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { configManager } from './config';
import { DatabaseTools } from './tools/database';
import { PageTools } from './tools/page';

export class NotionMCPServer {
  private server: Server;
  private databaseTools: DatabaseTools;
  private pageTools: PageTools;

  constructor() {
    this.server = new Server(
      {
        name: 'notion-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.databaseTools = new DatabaseTools();
    this.pageTools = new PageTools();

    this.setupHandlers();
  }

  private setupHandlers(): void {
    // 列出所有可用工具
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          ...this.databaseTools.getTools(),
          ...this.pageTools.getTools(),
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
        if (name.startsWith('notion_database_')) {
          result = await this.databaseTools.handleToolCall(name, toolArgs);
        } else if (name.startsWith('notion_page_')) {
          result = await this.pageTools.handleToolCall(name, toolArgs);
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
    console.error('Notion MCP Server 已启动');
  }
}
