import { z } from 'zod';
import { issueApi } from '../api/issue';
import { logger } from '../utils/logger';
import { ToolDefinition, ToolHandler } from '../types';

const GetIssueSchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
  issueNumber: z.number().int().positive(),
});

const ListIssuesSchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
  state: z.enum(['open', 'closed', 'all']).optional(),
  labels: z.string().optional(),
  sort: z.enum(['created', 'updated', 'comments']).optional(),
  direction: z.enum(['asc', 'desc']).optional(),
  since: z.string().optional(),
  milestone: z.string().optional(),
  assignee: z.string().optional(),
  creator: z.string().optional(),
  mentioned: z.string().optional(),
  perPage: z.number().int().positive().optional(),
  page: z.number().int().positive().optional(),
});

const CreateIssueSchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
  title: z.string().min(1),
  body: z.string().optional(),
  assignees: z.array(z.string()).optional(),
  labels: z.array(z.string()).optional(),
  milestone: z.number().int().optional(),
});

const UpdateIssueSchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
  issueNumber: z.number().int().positive(),
  title: z.string().optional(),
  body: z.string().optional(),
  state: z.enum(['open', 'closed']).optional(),
  assignees: z.array(z.string()).optional(),
  labels: z.array(z.string()).optional(),
  milestone: z.number().int().nullable().optional(),
});

const CloseIssueSchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
  issueNumber: z.number().int().positive(),
});

const ReopenIssueSchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
  issueNumber: z.number().int().positive(),
});

export class IssueTools implements ToolHandler {
  getTools(): ToolDefinition[] {
    return [
      {
        name: 'github_issue_get',
        description: '获取 GitHub Issue 详情',
        inputSchema: {
          type: 'object',
          properties: {
            owner: {
              type: 'string',
              description: '仓库所有者用户名',
            },
            repo: {
              type: 'string',
              description: '仓库名称',
            },
            issueNumber: {
              type: 'number',
              description: 'Issue 编号',
            },
          },
          required: ['owner', 'repo', 'issueNumber'],
        },
      },
      {
        name: 'github_issue_list',
        description: '列出 GitHub 仓库的 Issues',
        inputSchema: {
          type: 'object',
          properties: {
            owner: {
              type: 'string',
              description: '仓库所有者用户名',
            },
            repo: {
              type: 'string',
              description: '仓库名称',
            },
            state: {
              type: 'string',
              enum: ['open', 'closed', 'all'],
              description: 'Issue 状态过滤',
            },
            labels: {
              type: 'string',
              description: '标签过滤（逗号分隔）',
            },
            sort: {
              type: 'string',
              enum: ['created', 'updated', 'comments'],
              description: '排序方式',
            },
            direction: {
              type: 'string',
              enum: ['asc', 'desc'],
              description: '排序方向',
            },
            since: {
              type: 'string',
              description: '筛选此时间之后更新的 Issues（ISO 8601 格式）',
            },
            milestone: {
              type: 'string',
              description: '里程碑过滤',
            },
            assignee: {
              type: 'string',
              description: '指派人过滤',
            },
            creator: {
              type: 'string',
              description: '创建者过滤',
            },
            mentioned: {
              type: 'string',
              description: '提及用户过滤',
            },
            perPage: {
              type: 'number',
              description: '每页数量',
            },
            page: {
              type: 'number',
              description: '页码',
            },
          },
          required: ['owner', 'repo'],
        },
      },
      {
        name: 'github_issue_create',
        description: '创建 GitHub Issue',
        inputSchema: {
          type: 'object',
          properties: {
            owner: {
              type: 'string',
              description: '仓库所有者用户名',
            },
            repo: {
              type: 'string',
              description: '仓库名称',
            },
            title: {
              type: 'string',
              description: 'Issue 标题',
            },
            body: {
              type: 'string',
              description: 'Issue 内容',
            },
            assignees: {
              type: 'array',
              items: { type: 'string' },
              description: '指派用户列表',
            },
            labels: {
              type: 'array',
              items: { type: 'string' },
              description: '标签列表',
            },
            milestone: {
              type: 'number',
              description: '里程碑编号',
            },
          },
          required: ['owner', 'repo', 'title'],
        },
      },
      {
        name: 'github_issue_update',
        description: '更新 GitHub Issue',
        inputSchema: {
          type: 'object',
          properties: {
            owner: {
              type: 'string',
              description: '仓库所有者用户名',
            },
            repo: {
              type: 'string',
              description: '仓库名称',
            },
            issueNumber: {
              type: 'number',
              description: 'Issue 编号',
            },
            title: {
              type: 'string',
              description: '新的 Issue 标题',
            },
            body: {
              type: 'string',
              description: '新的 Issue 内容',
            },
            state: {
              type: 'string',
              enum: ['open', 'closed'],
              description: 'Issue 状态',
            },
            assignees: {
              type: 'array',
              items: { type: 'string' },
              description: '指派用户列表',
            },
            labels: {
              type: 'array',
              items: { type: 'string' },
              description: '标签列表',
            },
            milestone: {
              type: 'number',
              description: '里程碑编号（null 取消里程碑）',
            },
          },
          required: ['owner', 'repo', 'issueNumber'],
        },
      },
      {
        name: 'github_issue_close',
        description: '关闭 GitHub Issue',
        inputSchema: {
          type: 'object',
          properties: {
            owner: {
              type: 'string',
              description: '仓库所有者用户名',
            },
            repo: {
              type: 'string',
              description: '仓库名称',
            },
            issueNumber: {
              type: 'number',
              description: 'Issue 编号',
            },
          },
          required: ['owner', 'repo', 'issueNumber'],
        },
      },
      {
        name: 'github_issue_reopen',
        description: '重新打开 GitHub Issue',
        inputSchema: {
          type: 'object',
          properties: {
            owner: {
              type: 'string',
              description: '仓库所有者用户名',
            },
            repo: {
              type: 'string',
              description: '仓库名称',
            },
            issueNumber: {
              type: 'number',
              description: 'Issue 编号',
            },
          },
          required: ['owner', 'repo', 'issueNumber'],
        },
      },
    ];
  }

  async handleToolCall(name: string, args: Record<string, unknown>): Promise<unknown> {
    logger.info(`调用 Issue 工具: ${name}`, { args });

    switch (name) {
      case 'github_issue_get':
        return this.getIssue(args);
      case 'github_issue_list':
        return this.listIssues(args);
      case 'github_issue_create':
        return this.createIssue(args);
      case 'github_issue_update':
        return this.updateIssue(args);
      case 'github_issue_close':
        return this.closeIssue(args);
      case 'github_issue_reopen':
        return this.reopenIssue(args);
      default:
        throw new Error(`未知的 Issue 工具: ${name}`);
    }
  }

  private async getIssue(args: Record<string, unknown>): Promise<unknown> {
    const request = GetIssueSchema.parse(args);
    return issueApi.getIssue(request);
  }

  private async listIssues(args: Record<string, unknown>): Promise<unknown> {
    const parsed = ListIssuesSchema.parse(args);
    // Map camelCase to snake_case for GitHub API
    const request: any = { owner: parsed.owner, repo: parsed.repo };
    if (parsed.state !== undefined) request.state = parsed.state;
    if (parsed.labels !== undefined) request.labels = parsed.labels;
    if (parsed.sort !== undefined) request.sort = parsed.sort;
    if (parsed.direction !== undefined) request.direction = parsed.direction;
    if (parsed.since !== undefined) request.since = parsed.since;
    if (parsed.milestone !== undefined) request.milestone = parsed.milestone;
    if (parsed.assignee !== undefined) request.assignee = parsed.assignee;
    if (parsed.creator !== undefined) request.creator = parsed.creator;
    if (parsed.mentioned !== undefined) request.mentioned = parsed.mentioned;
    if (parsed.perPage !== undefined) request.per_page = parsed.perPage;
    if (parsed.page !== undefined) request.page = parsed.page;
    return issueApi.listIssues(request);
  }

  private async createIssue(args: Record<string, unknown>): Promise<unknown> {
    const request = CreateIssueSchema.parse(args);
    return issueApi.createIssue(request);
  }

  private async updateIssue(args: Record<string, unknown>): Promise<unknown> {
    const request = UpdateIssueSchema.parse(args);
    return issueApi.updateIssue(request);
  }

  private async closeIssue(args: Record<string, unknown>): Promise<unknown> {
    const request = CloseIssueSchema.parse(args);
    return issueApi.closeIssue(request.owner, request.repo, request.issueNumber);
  }

  private async reopenIssue(args: Record<string, unknown>): Promise<unknown> {
    const request = ReopenIssueSchema.parse(args);
    return issueApi.reopenIssue(request.owner, request.repo, request.issueNumber);
  }
}

export const issueTools = new IssueTools();
