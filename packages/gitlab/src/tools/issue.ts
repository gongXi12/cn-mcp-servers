import { z } from 'zod';
import { issueApi } from '../api/issue';
import { logger } from '../utils/logger';
import { ToolDefinition, ToolHandler } from '../types';

const GetIssueSchema = z.object({
  projectId: z.string().min(1),
  issueIid: z.number().int().positive(),
});

const ListIssuesSchema = z.object({
  projectId: z.string().min(1),
  state: z.enum(['opened', 'closed']).optional(),
  labels: z.string().optional(),
  sort: z.enum(['asc', 'desc']).optional(),
  orderBy: z.enum(['created_at', 'updated_at']).optional(),
  milestone: z.string().optional(),
  assigneeId: z.number().int().optional(),
  authorId: z.number().int().optional(),
  search: z.string().optional(),
  createdAfter: z.string().optional(),
  createdBefore: z.string().optional(),
  updatedAfter: z.string().optional(),
  updatedBefore: z.string().optional(),
  perPage: z.number().int().positive().optional(),
  page: z.number().int().positive().optional(),
});

const CreateIssueSchema = z.object({
  projectId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  assigneeIds: z.array(z.number().int()).optional(),
  labelIds: z.array(z.number().int()).optional(),
  labels: z.string().optional(),
  milestoneId: z.number().int().optional(),
  dueDate: z.string().optional(),
  confidential: z.boolean().optional(),
});

const UpdateIssueSchema = z.object({
  projectId: z.string().min(1),
  issueIid: z.number().int().positive(),
  title: z.string().optional(),
  description: z.string().optional(),
  stateEvent: z.enum(['close', 'reopen']).optional(),
  assigneeIds: z.array(z.number().int()).optional(),
  labelIds: z.array(z.number().int()).optional(),
  labels: z.string().optional(),
  milestoneId: z.number().int().nullable().optional(),
  dueDate: z.string().nullable().optional(),
  confidential: z.boolean().optional(),
});

const CloseIssueSchema = z.object({
  projectId: z.string().min(1),
  issueIid: z.number().int().positive(),
});

const ReopenIssueSchema = z.object({
  projectId: z.string().min(1),
  issueIid: z.number().int().positive(),
});

export class IssueTools implements ToolHandler {
  getTools(): ToolDefinition[] {
    return [
      {
        name: 'gitlab_issue_get',
        description: '获取 GitLab Issue 详情',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: {
              type: 'string',
              description: '项目 ID 或项目路径',
            },
            issueIid: {
              type: 'number',
              description: 'Issue 内部 ID（IID）',
            },
          },
          required: ['projectId', 'issueIid'],
        },
      },
      {
        name: 'gitlab_issue_list',
        description: '列出 GitLab 项目的 Issues',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: {
              type: 'string',
              description: '项目 ID 或项目路径',
            },
            state: {
              type: 'string',
              enum: ['opened', 'closed'],
              description: 'Issue 状态过滤',
            },
            labels: {
              type: 'string',
              description: '标签过滤（逗号分隔）',
            },
            sort: {
              type: 'string',
              enum: ['asc', 'desc'],
              description: '排序方向',
            },
            orderBy: {
              type: 'string',
              enum: ['created_at', 'updated_at'],
              description: '排序字段',
            },
            milestone: {
              type: 'string',
              description: '里程碑过滤',
            },
            assigneeId: {
              type: 'number',
              description: '指派人 ID 过滤',
            },
            authorId: {
              type: 'number',
              description: '创建者 ID 过滤',
            },
            search: {
              type: 'string',
              description: '搜索关键词',
            },
            createdAfter: {
              type: 'string',
              description: '筛选此时间之后创建的 Issues（ISO 8601 格式）',
            },
            createdBefore: {
              type: 'string',
              description: '筛选此时间之前创建的 Issues（ISO 8601 格式）',
            },
            updatedAfter: {
              type: 'string',
              description: '筛选此时间之后更新的 Issues（ISO 8601 格式）',
            },
            updatedBefore: {
              type: 'string',
              description: '筛选此时间之前更新的 Issues（ISO 8601 格式）',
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
          required: ['projectId'],
        },
      },
      {
        name: 'gitlab_issue_create',
        description: '创建 GitLab Issue',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: {
              type: 'string',
              description: '项目 ID 或项目路径',
            },
            title: {
              type: 'string',
              description: 'Issue 标题',
            },
            description: {
              type: 'string',
              description: 'Issue 描述',
            },
            assigneeIds: {
              type: 'array',
              items: { type: 'number' },
              description: '指派用户 ID 列表',
            },
            labelIds: {
              type: 'array',
              items: { type: 'number' },
              description: '标签 ID 列表',
            },
            labels: {
              type: 'string',
              description: '标签名称（逗号分隔）',
            },
            milestoneId: {
              type: 'number',
              description: '里程碑 ID',
            },
            dueDate: {
              type: 'string',
              description: '截止日期（YYYY-MM-DD 格式）',
            },
            confidential: {
              type: 'boolean',
              description: '是否为机密 Issue',
            },
          },
          required: ['projectId', 'title'],
        },
      },
      {
        name: 'gitlab_issue_update',
        description: '更新 GitLab Issue',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: {
              type: 'string',
              description: '项目 ID 或项目路径',
            },
            issueIid: {
              type: 'number',
              description: 'Issue 内部 ID（IID）',
            },
            title: {
              type: 'string',
              description: '新的 Issue 标题',
            },
            description: {
              type: 'string',
              description: '新的 Issue 描述',
            },
            stateEvent: {
              type: 'string',
              enum: ['close', 'reopen'],
              description: '状态变更事件',
            },
            assigneeIds: {
              type: 'array',
              items: { type: 'number' },
              description: '指派用户 ID 列表',
            },
            labelIds: {
              type: 'array',
              items: { type: 'number' },
              description: '标签 ID 列表',
            },
            labels: {
              type: 'string',
              description: '标签名称（逗号分隔）',
            },
            milestoneId: {
              type: 'number',
              description: '里程碑 ID（null 取消里程碑）',
            },
            dueDate: {
              type: 'string',
              description: '截止日期（null 取消截止日期）',
            },
            confidential: {
              type: 'boolean',
              description: '是否为机密 Issue',
            },
          },
          required: ['projectId', 'issueIid'],
        },
      },
      {
        name: 'gitlab_issue_close',
        description: '关闭 GitLab Issue',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: {
              type: 'string',
              description: '项目 ID 或项目路径',
            },
            issueIid: {
              type: 'number',
              description: 'Issue 内部 ID（IID）',
            },
          },
          required: ['projectId', 'issueIid'],
        },
      },
      {
        name: 'gitlab_issue_reopen',
        description: '重新打开 GitLab Issue',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: {
              type: 'string',
              description: '项目 ID 或项目路径',
            },
            issueIid: {
              type: 'number',
              description: 'Issue 内部 ID（IID）',
            },
          },
          required: ['projectId', 'issueIid'],
        },
      },
    ];
  }

  async handleToolCall(name: string, args: Record<string, unknown>): Promise<unknown> {
    logger.info(`调用 Issue 工具: ${name}`, { args });

    switch (name) {
      case 'gitlab_issue_get':
        return this.getIssue(args);
      case 'gitlab_issue_list':
        return this.listIssues(args);
      case 'gitlab_issue_create':
        return this.createIssue(args);
      case 'gitlab_issue_update':
        return this.updateIssue(args);
      case 'gitlab_issue_close':
        return this.closeIssue(args);
      case 'gitlab_issue_reopen':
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
    // Map camelCase to snake_case for GitLab API
    const request: any = { projectId: parsed.projectId };
    if (parsed.state !== undefined) request.state = parsed.state;
    if (parsed.labels !== undefined) request.labels = parsed.labels;
    if (parsed.sort !== undefined) request.sort = parsed.sort;
    if (parsed.orderBy !== undefined) request.order_by = parsed.orderBy;
    if (parsed.milestone !== undefined) request.milestone = parsed.milestone;
    if (parsed.assigneeId !== undefined) request.assignee_id = parsed.assigneeId;
    if (parsed.authorId !== undefined) request.author_id = parsed.authorId;
    if (parsed.search !== undefined) request.search = parsed.search;
    if (parsed.createdAfter !== undefined) request.created_after = parsed.createdAfter;
    if (parsed.createdBefore !== undefined) request.created_before = parsed.createdBefore;
    if (parsed.updatedAfter !== undefined) request.updated_after = parsed.updatedAfter;
    if (parsed.updatedBefore !== undefined) request.updated_before = parsed.updatedBefore;
    if (parsed.perPage !== undefined) request.per_page = parsed.perPage;
    if (parsed.page !== undefined) request.page = parsed.page;
    return issueApi.listIssues(request);
  }

  private async createIssue(args: Record<string, unknown>): Promise<unknown> {
    const parsed = CreateIssueSchema.parse(args);
    // Map camelCase to snake_case for GitLab API
    const request: any = { projectId: parsed.projectId, title: parsed.title };
    if (parsed.description !== undefined) request.description = parsed.description;
    if (parsed.assigneeIds !== undefined) request.assignee_ids = parsed.assigneeIds;
    if (parsed.labelIds !== undefined) request.label_ids = parsed.labelIds;
    if (parsed.labels !== undefined) request.labels = parsed.labels;
    if (parsed.milestoneId !== undefined) request.milestone_id = parsed.milestoneId;
    if (parsed.dueDate !== undefined) request.due_date = parsed.dueDate;
    if (parsed.confidential !== undefined) request.confidential = parsed.confidential;
    return issueApi.createIssue(request);
  }

  private async updateIssue(args: Record<string, unknown>): Promise<unknown> {
    const parsed = UpdateIssueSchema.parse(args);
    // Map camelCase to snake_case for GitLab API
    const request: any = { projectId: parsed.projectId, issueIid: parsed.issueIid };
    if (parsed.title !== undefined) request.title = parsed.title;
    if (parsed.description !== undefined) request.description = parsed.description;
    if (parsed.stateEvent !== undefined) request.state_event = parsed.stateEvent;
    if (parsed.assigneeIds !== undefined) request.assignee_ids = parsed.assigneeIds;
    if (parsed.labelIds !== undefined) request.label_ids = parsed.labelIds;
    if (parsed.labels !== undefined) request.labels = parsed.labels;
    if (parsed.milestoneId !== undefined) request.milestone_id = parsed.milestoneId;
    if (parsed.dueDate !== undefined) request.due_date = parsed.dueDate;
    if (parsed.confidential !== undefined) request.confidential = parsed.confidential;
    return issueApi.updateIssue(request);
  }

  private async closeIssue(args: Record<string, unknown>): Promise<unknown> {
    const request = CloseIssueSchema.parse(args);
    return issueApi.closeIssue(request.projectId, request.issueIid);
  }

  private async reopenIssue(args: Record<string, unknown>): Promise<unknown> {
    const request = ReopenIssueSchema.parse(args);
    return issueApi.reopenIssue(request.projectId, request.issueIid);
  }
}

export const issueTools = new IssueTools();