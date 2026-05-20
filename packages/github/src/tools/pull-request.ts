import { z } from 'zod';
import { pullRequestApi } from '../api/pull-request';
import { logger } from '../utils/logger';
import { ToolDefinition, ToolHandler } from '../types';

const GetPullRequestSchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
  pullNumber: z.number().int().positive(),
});

const ListPullRequestsSchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
  state: z.enum(['open', 'closed', 'all']).optional(),
  head: z.string().optional(),
  base: z.string().optional(),
  sort: z.enum(['created', 'updated', 'popularity', 'long-running']).optional(),
  direction: z.enum(['asc', 'desc']).optional(),
  perPage: z.number().int().positive().optional(),
  page: z.number().int().positive().optional(),
});

const CreatePullRequestSchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
  title: z.string().min(1),
  body: z.string().optional(),
  head: z.string().min(1),
  base: z.string().min(1),
  draft: z.boolean().optional(),
  maintainerCanModify: z.boolean().optional(),
});

const UpdatePullRequestSchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
  pullNumber: z.number().int().positive(),
  title: z.string().optional(),
  body: z.string().optional(),
  state: z.enum(['open', 'closed']).optional(),
  base: z.string().optional(),
  maintainerCanModify: z.boolean().optional(),
});

const MergePullRequestSchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
  pullNumber: z.number().int().positive(),
  commitTitle: z.string().optional(),
  commitMessage: z.string().optional(),
  mergeMethod: z.enum(['merge', 'squash', 'rebase']).optional(),
});

const ClosePullRequestSchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
  pullNumber: z.number().int().positive(),
});

export class PullRequestTools implements ToolHandler {
  getTools(): ToolDefinition[] {
    return [
      {
        name: 'github_pr_get',
        description: '获取 GitHub Pull Request 详情',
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
            pullNumber: {
              type: 'number',
              description: 'PR 编号',
            },
          },
          required: ['owner', 'repo', 'pullNumber'],
        },
      },
      {
        name: 'github_pr_list',
        description: '列出 GitHub 仓库的 Pull Requests',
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
              description: 'PR 状态过滤',
            },
            head: {
              type: 'string',
              description: '过滤 head 分支',
            },
            base: {
              type: 'string',
              description: '过滤 base 分支',
            },
            sort: {
              type: 'string',
              enum: ['created', 'updated', 'popularity', 'long-running'],
              description: '排序方式',
            },
            direction: {
              type: 'string',
              enum: ['asc', 'desc'],
              description: '排序方向',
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
        name: 'github_pr_create',
        description: '创建 GitHub Pull Request',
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
              description: 'PR 标题',
            },
            body: {
              type: 'string',
              description: 'PR 描述内容',
            },
            head: {
              type: 'string',
              description: '源分支名称',
            },
            base: {
              type: 'string',
              description: '目标分支名称',
            },
            draft: {
              type: 'boolean',
              description: '是否为草稿 PR',
            },
            maintainerCanModify: {
              type: 'boolean',
              description: '维护者是否可修改',
            },
          },
          required: ['owner', 'repo', 'title', 'head', 'base'],
        },
      },
      {
        name: 'github_pr_update',
        description: '更新 GitHub Pull Request',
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
            pullNumber: {
              type: 'number',
              description: 'PR 编号',
            },
            title: {
              type: 'string',
              description: '新的 PR 标题',
            },
            body: {
              type: 'string',
              description: '新的 PR 描述内容',
            },
            state: {
              type: 'string',
              enum: ['open', 'closed'],
              description: 'PR 状态',
            },
            base: {
              type: 'string',
              description: '新的目标分支',
            },
            maintainerCanModify: {
              type: 'boolean',
              description: '维护者是否可修改',
            },
          },
          required: ['owner', 'repo', 'pullNumber'],
        },
      },
      {
        name: 'github_pr_merge',
        description: '合并 GitHub Pull Request',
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
            pullNumber: {
              type: 'number',
              description: 'PR 编号',
            },
            commitTitle: {
              type: 'string',
              description: '合并提交标题',
            },
            commitMessage: {
              type: 'string',
              description: '合并提交消息',
            },
            mergeMethod: {
              type: 'string',
              enum: ['merge', 'squash', 'rebase'],
              description: '合并方式',
            },
          },
          required: ['owner', 'repo', 'pullNumber'],
        },
      },
      {
        name: 'github_pr_close',
        description: '关闭 GitHub Pull Request',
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
            pullNumber: {
              type: 'number',
              description: 'PR 编号',
            },
          },
          required: ['owner', 'repo', 'pullNumber'],
        },
      },
    ];
  }

  async handleToolCall(name: string, args: Record<string, unknown>): Promise<unknown> {
    logger.info(`调用 PR 工具: ${name}`, { args });

    switch (name) {
      case 'github_pr_get':
        return this.getPullRequest(args);
      case 'github_pr_list':
        return this.listPullRequests(args);
      case 'github_pr_create':
        return this.createPullRequest(args);
      case 'github_pr_update':
        return this.updatePullRequest(args);
      case 'github_pr_merge':
        return this.mergePullRequest(args);
      case 'github_pr_close':
        return this.closePullRequest(args);
      default:
        throw new Error(`未知的 PR 工具: ${name}`);
    }
  }

  private async getPullRequest(args: Record<string, unknown>): Promise<unknown> {
    const request = GetPullRequestSchema.parse(args);
    return pullRequestApi.getPullRequest(request);
  }

  private async listPullRequests(args: Record<string, unknown>): Promise<unknown> {
    const parsed = ListPullRequestsSchema.parse(args);
    // Map camelCase to snake_case for GitHub API
    const request: any = { owner: parsed.owner, repo: parsed.repo };
    if (parsed.state !== undefined) request.state = parsed.state;
    if (parsed.head !== undefined) request.head = parsed.head;
    if (parsed.base !== undefined) request.base = parsed.base;
    if (parsed.sort !== undefined) request.sort = parsed.sort;
    if (parsed.direction !== undefined) request.direction = parsed.direction;
    if (parsed.perPage !== undefined) request.per_page = parsed.perPage;
    if (parsed.page !== undefined) request.page = parsed.page;
    return pullRequestApi.listPullRequests(request);
  }

  private async createPullRequest(args: Record<string, unknown>): Promise<unknown> {
    const parsed = CreatePullRequestSchema.parse(args);
    // Map camelCase to snake_case for GitHub API
    const request: any = {
      owner: parsed.owner,
      repo: parsed.repo,
      title: parsed.title,
      head: parsed.head,
      base: parsed.base,
    };
    if (parsed.body !== undefined) request.body = parsed.body;
    if (parsed.draft !== undefined) request.draft = parsed.draft;
    if (parsed.maintainerCanModify !== undefined) request.maintainer_can_modify = parsed.maintainerCanModify;
    return pullRequestApi.createPullRequest(request);
  }

  private async updatePullRequest(args: Record<string, unknown>): Promise<unknown> {
    const parsed = UpdatePullRequestSchema.parse(args);
    // Map camelCase to snake_case for GitHub API
    const request: any = {
      owner: parsed.owner,
      repo: parsed.repo,
      pullNumber: parsed.pullNumber,
    };
    if (parsed.title !== undefined) request.title = parsed.title;
    if (parsed.body !== undefined) request.body = parsed.body;
    if (parsed.state !== undefined) request.state = parsed.state;
    if (parsed.base !== undefined) request.base = parsed.base;
    if (parsed.maintainerCanModify !== undefined) request.maintainer_can_modify = parsed.maintainerCanModify;
    return pullRequestApi.updatePullRequest(request);
  }

  private async mergePullRequest(args: Record<string, unknown>): Promise<unknown> {
    const parsed = MergePullRequestSchema.parse(args);
    // Map camelCase to snake_case for GitHub API
    const request: any = {
      owner: parsed.owner,
      repo: parsed.repo,
      pullNumber: parsed.pullNumber,
    };
    if (parsed.commitTitle !== undefined) request.commit_title = parsed.commitTitle;
    if (parsed.commitMessage !== undefined) request.commit_message = parsed.commitMessage;
    if (parsed.mergeMethod !== undefined) request.merge_method = parsed.mergeMethod;
    return pullRequestApi.mergePullRequest(request);
  }

  private async closePullRequest(args: Record<string, unknown>): Promise<unknown> {
    const request = ClosePullRequestSchema.parse(args);
    return pullRequestApi.closePullRequest(request.owner, request.repo, request.pullNumber);
  }
}

export const pullRequestTools = new PullRequestTools();
