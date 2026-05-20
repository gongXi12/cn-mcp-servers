import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { configManager } from './config';
import { postgresClient } from './api/client';
import { QueryTools } from './tools/query';
import { logger } from './utils/logger';

export class PostgreSQLMCPServer {
  private server: Server;
  private queryTools: QueryTools;

  constructor() {
    this.server = new Server(
      {
        name: 'postgresql-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.queryTools = new QueryTools();

    this.setupHandlers();
  }

  private setupHandlers(): void {
    // 列出所有可用工具
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [...this.queryTools.getTools()],
      };
    });

    // 处理工具调用
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        let result: unknown;
        const toolArgs = (args ?? {}) as Record<string, unknown>;

        // 根据工具名称分发到对应的处理器
        if (name.startsWith('postgres_')) {
          result = await this.queryTools.handleToolCall(name, toolArgs);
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
    try {
      // 初始化数据库连接
      await postgresClient.connect();

      const transport = new StdioServerTransport();
      await this.server.connect(transport);
      logger.info('PostgreSQL MCP Server 已启动');
    } catch (error) {
      logger.error('启动 PostgreSQL MCP Server 失败', { error });
      throw error;
    }
  }

  async stop(): Promise<void> {
    try {
      await postgresClient.disconnect();
      logger.info('PostgreSQL MCP Server 已停止');
    } catch (error) {
      logger.error('停止 PostgreSQL MCP Server 失败', { error });
    }
  }
}
