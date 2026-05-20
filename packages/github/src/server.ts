import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { RepositoryTools } from './tools/repository';
import { IssueTools } from './tools/issue';
import { PullRequestTools } from './tools/pull-request';

export class GitHubMCPServer {
  private server: Server;
  private repositoryTools: RepositoryTools;
  private issueTools: IssueTools;
  private pullRequestTools: PullRequestTools;

  constructor() {
    this.server = new Server(
      {
        name: 'github-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.repositoryTools = new RepositoryTools();
    this.issueTools = new IssueTools();
    this.pullRequestTools = new PullRequestTools();

    this.setupHandlers();
  }

  private setupHandlers(): void {
    // 列出所有可用工具
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          ...this.repositoryTools.getTools(),
          ...this.issueTools.getTools(),
          ...this.pullRequestTools.getTools(),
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
        if (name.startsWith('github_repo_')) {
          result = await this.repositoryTools.handleToolCall(name, toolArgs);
        } else if (name.startsWith('github_issue_')) {
          result = await this.issueTools.handleToolCall(name, toolArgs);
        } else if (name.startsWith('github_pr_')) {
          result = await this.pullRequestTools.handleToolCall(name, toolArgs);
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
    console.error('GitHub MCP Server 已启动');
  }
}
