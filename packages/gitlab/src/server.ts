import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { ProjectTools } from './tools/project';
import { IssueTools } from './tools/issue';
import { MergeRequestTools } from './tools/merge-request';

export class GitLabMCPServer {
  private server: Server;
  private projectTools: ProjectTools;
  private issueTools: IssueTools;
  private mergeRequestTools: MergeRequestTools;

  constructor() {
    this.server = new Server(
      {
        name: 'gitlab-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.projectTools = new ProjectTools();
    this.issueTools = new IssueTools();
    this.mergeRequestTools = new MergeRequestTools();

    this.setupHandlers();
  }

  private setupHandlers(): void {
    // 列出所有可用工具
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          ...this.projectTools.getTools(),
          ...this.issueTools.getTools(),
          ...this.mergeRequestTools.getTools(),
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
        if (name.startsWith('gitlab_project_')) {
          result = await this.projectTools.handleToolCall(name, toolArgs);
        } else if (name.startsWith('gitlab_issue_')) {
          result = await this.issueTools.handleToolCall(name, toolArgs);
        } else if (name.startsWith('gitlab_mr_')) {
          result = await this.mergeRequestTools.handleToolCall(name, toolArgs);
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
    console.error('GitLab MCP Server 已启动');
  }
}