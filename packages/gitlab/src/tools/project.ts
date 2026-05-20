import { z } from 'zod';
import { projectApi } from '../api/project';
import { logger } from '../utils/logger';
import { ToolDefinition, ToolHandler } from '../types';

const GetProjectSchema = z.object({
  projectId: z.string().min(1),
});

const ListProjectsSchema = z.object({
  visibility: z.enum(['private', 'internal', 'public']).optional(),
  owned: z.boolean().optional(),
  starred: z.boolean().optional(),
  membership: z.boolean().optional(),
  search: z.string().optional(),
  sort: z.enum(['asc', 'desc']).optional(),
  orderBy: z.enum(['id', 'name', 'path', 'created_at', 'updated_at', 'last_activity_at']).optional(),
  perPage: z.number().int().positive().optional(),
  page: z.number().int().positive().optional(),
});

const CreateProjectSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  visibility: z.enum(['private', 'internal', 'public']).optional(),
  namespaceId: z.number().int().optional(),
  initializeWithReadme: z.boolean().optional(),
  defaultBranch: z.string().optional(),
  issuesEnabled: z.boolean().optional(),
  mergeRequestsEnabled: z.boolean().optional(),
  wikiEnabled: z.boolean().optional(),
});

const UpdateProjectSchema = z.object({
  projectId: z.string().min(1),
  name: z.string().optional(),
  description: z.string().optional(),
  visibility: z.enum(['private', 'internal', 'public']).optional(),
  defaultBranch: z.string().optional(),
  issuesEnabled: z.boolean().optional(),
  mergeRequestsEnabled: z.boolean().optional(),
  wikiEnabled: z.boolean().optional(),
});

const DeleteProjectSchema = z.object({
  projectId: z.string().min(1),
});

const ListUserProjectsSchema = z.object({
  userId: z.string().min(1),
  perPage: z.number().int().positive().optional(),
  page: z.number().int().positive().optional(),
});

const ListGroupProjectsSchema = z.object({
  groupId: z.string().min(1),
  perPage: z.number().int().positive().optional(),
  page: z.number().int().positive().optional(),
});

export class ProjectTools implements ToolHandler {
  getTools(): ToolDefinition[] {
    return [
      {
        name: 'gitlab_project_get',
        description: '获取 GitLab 项目详情',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: {
              type: 'string',
              description: '项目 ID 或项目路径（如 "namespace/project"）',
            },
          },
          required: ['projectId'],
        },
      },
      {
        name: 'gitlab_project_list',
        description: '列出 GitLab 项目',
        inputSchema: {
          type: 'object',
          properties: {
            visibility: {
              type: 'string',
              enum: ['private', 'internal', 'public'],
              description: '项目可见性过滤',
            },
            owned: {
              type: 'boolean',
              description: '只显示自己拥有的项目',
            },
            starred: {
              type: 'boolean',
              description: '只显示已收藏的项目',
            },
            membership: {
              type: 'boolean',
              description: '只显示自己参与的项目',
            },
            search: {
              type: 'string',
              description: '搜索关键词',
            },
            sort: {
              type: 'string',
              enum: ['asc', 'desc'],
              description: '排序方向',
            },
            orderBy: {
              type: 'string',
              enum: ['id', 'name', 'path', 'created_at', 'updated_at', 'last_activity_at'],
              description: '排序字段',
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
        name: 'gitlab_project_create',
        description: '创建 GitLab 项目',
        inputSchema: {
          type: 'object',
          properties: {
            name: {
              type: 'string',
              description: '项目名称',
            },
            description: {
              type: 'string',
              description: '项目描述',
            },
            visibility: {
              type: 'string',
              enum: ['private', 'internal', 'public'],
              description: '项目可见性',
            },
            namespaceId: {
              type: 'number',
              description: '命名空间 ID',
            },
            initializeWithReadme: {
              type: 'boolean',
              description: '是否初始化 README 文件',
            },
            defaultBranch: {
              type: 'string',
              description: '默认分支名称',
            },
            issuesEnabled: {
              type: 'boolean',
              description: '是否启用 Issues',
            },
            mergeRequestsEnabled: {
              type: 'boolean',
              description: '是否启用 Merge Requests',
            },
            wikiEnabled: {
              type: 'boolean',
              description: '是否启用 Wiki',
            },
          },
          required: ['name'],
        },
      },
      {
        name: 'gitlab_project_update',
        description: '更新 GitLab 项目信息',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: {
              type: 'string',
              description: '项目 ID 或项目路径',
            },
            name: {
              type: 'string',
              description: '新的项目名称',
            },
            description: {
              type: 'string',
              description: '新的项目描述',
            },
            visibility: {
              type: 'string',
              enum: ['private', 'internal', 'public'],
              description: '项目可见性',
            },
            defaultBranch: {
              type: 'string',
              description: '默认分支名称',
            },
            issuesEnabled: {
              type: 'boolean',
              description: '是否启用 Issues',
            },
            mergeRequestsEnabled: {
              type: 'boolean',
              description: '是否启用 Merge Requests',
            },
            wikiEnabled: {
              type: 'boolean',
              description: '是否启用 Wiki',
            },
          },
          required: ['projectId'],
        },
      },
      {
        name: 'gitlab_project_delete',
        description: '删除 GitLab 项目（危险操作）',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: {
              type: 'string',
              description: '项目 ID 或项目路径',
            },
          },
          required: ['projectId'],
        },
      },
      {
        name: 'gitlab_project_list_user',
        description: '列出指定用户的 GitLab 项目',
        inputSchema: {
          type: 'object',
          properties: {
            userId: {
              type: 'string',
              description: '用户 ID',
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
          required: ['userId'],
        },
      },
      {
        name: 'gitlab_project_list_group',
        description: '列出指定群组的 GitLab 项目',
        inputSchema: {
          type: 'object',
          properties: {
            groupId: {
              type: 'string',
              description: '群组 ID 或群组路径',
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
          required: ['groupId'],
        },
      },
    ];
  }

  async handleToolCall(name: string, args: Record<string, unknown>): Promise<unknown> {
    logger.info(`调用项目工具: ${name}`, { args });

    switch (name) {
      case 'gitlab_project_get':
        return this.getProject(args);
      case 'gitlab_project_list':
        return this.listProjects(args);
      case 'gitlab_project_create':
        return this.createProject(args);
      case 'gitlab_project_update':
        return this.updateProject(args);
      case 'gitlab_project_delete':
        return this.deleteProject(args);
      case 'gitlab_project_list_user':
        return this.listUserProjects(args);
      case 'gitlab_project_list_group':
        return this.listGroupProjects(args);
      default:
        throw new Error(`未知的项目工具: ${name}`);
    }
  }

  private async getProject(args: Record<string, unknown>): Promise<unknown> {
    const request = GetProjectSchema.parse(args);
    return projectApi.getProject(request);
  }

  private async listProjects(args: Record<string, unknown>): Promise<unknown> {
    const parsed = ListProjectsSchema.parse(args);
    // Map camelCase to snake_case for GitLab API
    const request: any = {};
    if (parsed.visibility !== undefined) request.visibility = parsed.visibility;
    if (parsed.owned !== undefined) request.owned = parsed.owned;
    if (parsed.starred !== undefined) request.starred = parsed.starred;
    if (parsed.membership !== undefined) request.membership = parsed.membership;
    if (parsed.search !== undefined) request.search = parsed.search;
    if (parsed.sort !== undefined) request.sort = parsed.sort;
    if (parsed.orderBy !== undefined) request.order_by = parsed.orderBy;
    if (parsed.perPage !== undefined) request.per_page = parsed.perPage;
    if (parsed.page !== undefined) request.page = parsed.page;
    return projectApi.listProjects(request);
  }

  private async createProject(args: Record<string, unknown>): Promise<unknown> {
    const parsed = CreateProjectSchema.parse(args);
    // Map camelCase to snake_case for GitLab API
    const request: any = { name: parsed.name };
    if (parsed.description !== undefined) request.description = parsed.description;
    if (parsed.visibility !== undefined) request.visibility = parsed.visibility;
    if (parsed.namespaceId !== undefined) request.namespace_id = parsed.namespaceId;
    if (parsed.initializeWithReadme !== undefined) request.initialize_with_readme = parsed.initializeWithReadme;
    if (parsed.defaultBranch !== undefined) request.default_branch = parsed.defaultBranch;
    if (parsed.issuesEnabled !== undefined) request.issues_enabled = parsed.issuesEnabled;
    if (parsed.mergeRequestsEnabled !== undefined) request.merge_requests_enabled = parsed.mergeRequestsEnabled;
    if (parsed.wikiEnabled !== undefined) request.wiki_enabled = parsed.wikiEnabled;
    return projectApi.createProject(request);
  }

  private async updateProject(args: Record<string, unknown>): Promise<unknown> {
    const parsed = UpdateProjectSchema.parse(args);
    // Map camelCase to snake_case for GitLab API
    const request: any = { projectId: parsed.projectId };
    if (parsed.name !== undefined) request.name = parsed.name;
    if (parsed.description !== undefined) request.description = parsed.description;
    if (parsed.visibility !== undefined) request.visibility = parsed.visibility;
    if (parsed.defaultBranch !== undefined) request.default_branch = parsed.defaultBranch;
    if (parsed.issuesEnabled !== undefined) request.issues_enabled = parsed.issuesEnabled;
    if (parsed.mergeRequestsEnabled !== undefined) request.merge_requests_enabled = parsed.mergeRequestsEnabled;
    if (parsed.wikiEnabled !== undefined) request.wiki_enabled = parsed.wikiEnabled;
    return projectApi.updateProject(request);
  }

  private async deleteProject(args: Record<string, unknown>): Promise<unknown> {
    const request = DeleteProjectSchema.parse(args);
    await projectApi.deleteProject(request);
    return { success: true, message: `项目 ${request.projectId} 已删除` };
  }

  private async listUserProjects(args: Record<string, unknown>): Promise<unknown> {
    const request = ListUserProjectsSchema.parse(args);
    return projectApi.listUserProjects(request.userId, request.perPage, request.page);
  }

  private async listGroupProjects(args: Record<string, unknown>): Promise<unknown> {
    const request = ListGroupProjectsSchema.parse(args);
    return projectApi.listGroupProjects(request.groupId, request.perPage, request.page);
  }
}

export const projectTools = new ProjectTools();