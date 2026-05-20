import { z } from 'zod';
import { repositoryApi } from '../api/repository';
import { logger } from '../utils/logger';
import { ToolDefinition, ToolHandler } from '../types';

const GetRepositorySchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
});

const ListRepositoriesSchema = z.object({
  visibility: z.enum(['all', 'public', 'private']).optional(),
  affiliation: z.enum(['owner', 'collaborator', 'organization_member']).optional(),
  type: z.enum(['all', 'owner', 'public', 'private', 'member']).optional(),
  sort: z.enum(['created', 'updated', 'pushed', 'full_name']).optional(),
  direction: z.enum(['asc', 'desc']).optional(),
  perPage: z.number().int().positive().optional(),
  page: z.number().int().positive().optional(),
});

const CreateRepositorySchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  homepage: z.string().optional(),
  private: z.boolean().optional(),
  hasIssues: z.boolean().optional(),
  hasProjects: z.boolean().optional(),
  hasWiki: z.boolean().optional(),
  autoInit: z.boolean().optional(),
  gitignoreTemplate: z.string().optional(),
  licenseTemplate: z.string().optional(),
});

const UpdateRepositorySchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
  name: z.string().optional(),
  description: z.string().optional(),
  homepage: z.string().optional(),
  private: z.boolean().optional(),
  hasIssues: z.boolean().optional(),
  hasProjects: z.boolean().optional(),
  hasWiki: z.boolean().optional(),
  defaultBranch: z.string().optional(),
});

const DeleteRepositorySchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
});

const ListUserRepositoriesSchema = z.object({
  username: z.string().min(1),
  perPage: z.number().int().positive().optional(),
  page: z.number().int().positive().optional(),
});

export class RepositoryTools implements ToolHandler {
  getTools(): ToolDefinition[] {
    return [
      {
        name: 'github_repo_get',
        description: '获取 GitHub 仓库详情',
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
          },
          required: ['owner', 'repo'],
        },
      },
      {
        name: 'github_repo_list',
        description: '列出当前用户的 GitHub 仓库',
        inputSchema: {
          type: 'object',
          properties: {
            visibility: {
              type: 'string',
              enum: ['all', 'public', 'private'],
              description: '仓库可见性过滤',
            },
            affiliation: {
              type: 'string',
              enum: ['owner', 'collaborator', 'organization_member'],
              description: '仓库归属过滤',
            },
            type: {
              type: 'string',
              enum: ['all', 'owner', 'public', 'private', 'member'],
              description: '仓库类型过滤',
            },
            sort: {
              type: 'string',
              enum: ['created', 'updated', 'pushed', 'full_name'],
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
        },
      },
      {
        name: 'github_repo_create',
        description: '创建 GitHub 仓库',
        inputSchema: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: '仓库名称',
            },
            description: {
              type: 'string',
              description: '仓库描述',
            },
            homepage: {
              type: 'string',
              description: '项目主页 URL',
            },
            private: {
              type: 'boolean',
              description: '是否私有仓库',
            },
            hasIssues: {
              type: 'boolean',
              description: '是否启用 Issues',
            },
            hasProjects: {
              type: 'boolean',
              description: '是否启用 Projects',
            },
            hasWiki: {
              type: 'boolean',
              description: '是否启用 Wiki',
            },
            autoInit: {
              type: 'boolean',
              description: '是否自动初始化 README',
            },
            gitignoreTemplate: {
              type: 'string',
              description: 'Gitignore 模板',
            },
            licenseTemplate: {
              type: 'string',
              description: 'License 模板',
            },
          },
          required: ['name'],
        },
      },
      {
        name: 'github_repo_update',
        description: '更新 GitHub 仓库信息',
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
            name: {
              type: 'string',
              description: '新的仓库名称',
            },
            description: {
              type: 'string',
              description: '新的仓库描述',
            },
            homepage: {
              type: 'string',
              description: '新的项目主页 URL',
            },
            private: {
              type: 'boolean',
              description: '是否私有仓库',
            },
            hasIssues: {
              type: 'boolean',
              description: '是否启用 Issues',
            },
            hasProjects: {
              type: 'boolean',
              description: '是否启用 Projects',
            },
            hasWiki: {
              type: 'boolean',
              description: '是否启用 Wiki',
            },
            defaultBranch: {
              type: 'string',
              description: '默认分支名称',
            },
          },
          required: ['owner', 'repo'],
        },
      },
      {
        name: 'github_repo_delete',
        description: '删除 GitHub 仓库（危险操作）',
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
          },
          required: ['owner', 'repo'],
        },
      },
      {
        name: 'github_repo_list_user',
        description: '列出指定用户的 GitHub 仓库',
        inputSchema: {
          type: 'object',
          properties: {
            username: {
              type: 'string',
              description: '用户名',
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
          required: ['username'],
        },
      },
    ];
  }

  async handleToolCall(name: string, args: Record<string, unknown>): Promise<unknown> {
    logger.info(`调用仓库工具: ${name}`, { args });

    switch (name) {
      case 'github_repo_get':
        return this.getRepository(args);
      case 'github_repo_list':
        return this.listRepositories(args);
      case 'github_repo_create':
        return this.createRepository(args);
      case 'github_repo_update':
        return this.updateRepository(args);
      case 'github_repo_delete':
        return this.deleteRepository(args);
      case 'github_repo_list_user':
        return this.listUserRepositories(args);
      default:
        throw new Error(`未知的仓库工具: ${name}`);
    }
  }

  private async getRepository(args: Record<string, unknown>): Promise<unknown> {
    const request = GetRepositorySchema.parse(args);
    return repositoryApi.getRepository(request);
  }

  private async listRepositories(args: Record<string, unknown>): Promise<unknown> {
    const request = ListRepositoriesSchema.parse(args);
    return repositoryApi.listRepositories(request);
  }

  private async createRepository(args: Record<string, unknown>): Promise<unknown> {
    const parsed = CreateRepositorySchema.parse(args);
    // Map camelCase to snake_case for GitHub API
    const request: any = { name: parsed.name };
    if (parsed.description !== undefined) request.description = parsed.description;
    if (parsed.homepage !== undefined) request.homepage = parsed.homepage;
    if (parsed.private !== undefined) request.private = parsed.private;
    if (parsed.hasIssues !== undefined) request.has_issues = parsed.hasIssues;
    if (parsed.hasProjects !== undefined) request.has_projects = parsed.hasProjects;
    if (parsed.hasWiki !== undefined) request.has_wiki = parsed.hasWiki;
    if (parsed.autoInit !== undefined) request.auto_init = parsed.autoInit;
    if (parsed.gitignoreTemplate !== undefined) request.gitignore_template = parsed.gitignoreTemplate;
    if (parsed.licenseTemplate !== undefined) request.license_template = parsed.licenseTemplate;
    return repositoryApi.createRepository(request);
  }

  private async updateRepository(args: Record<string, unknown>): Promise<unknown> {
    const parsed = UpdateRepositorySchema.parse(args);
    // Map camelCase to snake_case for GitHub API
    const request: any = { owner: parsed.owner, repo: parsed.repo };
    if (parsed.name !== undefined) request.name = parsed.name;
    if (parsed.description !== undefined) request.description = parsed.description;
    if (parsed.homepage !== undefined) request.homepage = parsed.homepage;
    if (parsed.private !== undefined) request.private = parsed.private;
    if (parsed.hasIssues !== undefined) request.has_issues = parsed.hasIssues;
    if (parsed.hasProjects !== undefined) request.has_projects = parsed.hasProjects;
    if (parsed.hasWiki !== undefined) request.has_wiki = parsed.hasWiki;
    if (parsed.defaultBranch !== undefined) request.default_branch = parsed.defaultBranch;
    return repositoryApi.updateRepository(request);
  }

  private async deleteRepository(args: Record<string, unknown>): Promise<unknown> {
    const request = DeleteRepositorySchema.parse(args);
    await repositoryApi.deleteRepository(request);
    return { success: true, message: `仓库 ${request.owner}/${request.repo} 已删除` };
  }

  private async listUserRepositories(args: Record<string, unknown>): Promise<unknown> {
    const request = ListUserRepositoriesSchema.parse(args);
    return repositoryApi.listUserRepositories(request.username, request.perPage, request.page);
  }
}

export const repositoryTools = new RepositoryTools();
