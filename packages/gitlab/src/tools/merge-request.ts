import { z } from 'zod';
import { mergeRequestApi } from '../api/merge-request';
import { logger } from '../utils/logger';
import { ToolDefinition, ToolHandler } from '../types';

const GetMergeRequestSchema = z.object({
  projectId: z.string().min(1),
  mrIid: z.number().int().positive(),
});

const ListMergeRequestsSchema = z.object({
  projectId: z.string().min(1),
  state: z.enum(['opened', 'closed', 'merged']).optional(),
  labels: z.string().optional(),
  sort: z.enum(['asc', 'desc']).optional(),
  orderBy: z.enum(['created_at', 'updated_at']).optional(),
  milestone: z.string().optional(),
  assigneeId: z.number().int().optional(),
  authorId: z.number().int().optional(),
  sourceBranch: z.string().optional(),
  targetBranch: z.string().optional(),
  search: z.string().optional(),
  createdAfter: z.string().optional(),
  createdBefore: z.string().optional(),
  updatedAfter: z.string().optional(),
  updatedBefore: z.string().optional(),
  perPage: z.number().int().positive().optional(),
  page: z.number().int().positive().optional(),
});

const CreateMergeRequestSchema = z.object({
  projectId: z.string().min(1),
  sourceBranch: z.string().min(1),
  targetBranch: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  assigneeIds: z.array(z.number().int()).optional(),
  labelIds: z.array(z.number().int()).optional(),
  labels: z.string().optional(),
  milestoneId: z.number().int().optional(),
  removeSourceBranch: z.boolean().optional(),
  squash: z.boolean().optional(),
  draft: z.boolean().optional(),
});

const UpdateMergeRequestSchema = z.object({
  projectId: z.string().min(1),
  mrIid: z.number().int().positive(),
  title: z.string().optional(),
  description: z.string().optional(),
  targetBranch: z.string().optional(),
  assigneeIds: z.array(z.number().int()).optional(),
  labelIds: z.array(z.number().int()).optional(),
  labels: z.string().optional(),
  milestoneId: z.number().int().nullable().optional(),
  stateEvent: z.enum(['close', 'reopen']).optional(),
  removeSourceBranch: z.boolean().optional(),
  squash: z.boolean().optional(),
  discussionLocked: z.boolean().optional(),
});

const AcceptMergeRequestSchema = z.object({
  projectId: z.string().min(1),
  mrIid: z.number().int().positive(),
  mergeCommitMessage: z.string().optional(),
  squashCommitMessage: z.string().optional(),
  squash: z.boolean().optional(),
  shouldRemoveSourceBranch: z.boolean().optional(),
  mergeWhenPipelineSucceeds: z.boolean().optional(),
});

const CloseMergeRequestSchema = z.object({
  projectId: z.string().min(1),
  mrIid: z.number().int().positive(),
});

export class MergeRequestTools implements ToolHandler {
  getTools(): ToolDefinition[] {
    return [
      {
        name: 'gitlab_mr_get',
        description: '获取 GitLab Merge Request 详情',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: {
              type: 'string',
              description: '项目 ID 或项目路径',
            },
            mrIid: {
              type: 'number',
              description: 'Merge Request 内部 ID（IID）',
            },
          },
          required: ['projectId', 'mrIid'],
        },
      },
      {
        name: 'gitlab_mr_list',
        description: '列出 GitLab 项目的 Merge Requests',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: {
              type: 'string',
              description: '项目 ID 或项目路径',
            },
            state: {
              type: 'string',
              enum: ['opened', 'closed', 'merged'],
              description: 'MR 状态过滤',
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
            sourceBranch: {
              type: 'string',
              description: '源分支过滤',
            },
            targetBranch: {
              type: 'string',
              description: '目标分支过滤',
            },
            search: {
              type: 'string',
              description: '搜索关键词',
            },
            createdAfter: {
              type: 'string',
              description: '筛选此时间之后创建的 MR（ISO 8601 格式）',
            },
            createdBefore: {
              type: 'string',
              description: '筛选此时间之前创建的 MR（ISO 8601 格式）',
            },
            updatedAfter: {
              type: 'string',
              description: '筛选此时间之后更新的 MR（ISO 8601 格式）',
            },
            updatedBefore: {
              type: 'string',
              description: '筛选此时间之前更新的 MR（ISO 8601 格式）',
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
        name: 'gitlab_mr_create',
        description: '创建 GitLab Merge Request',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: {
              type: 'string',
              description: '项目 ID 或项目路径',
            },
            sourceBranch: {
              type: 'string',
              description: '源分支名称',
            },
            targetBranch: {
              type: 'string',
              description: '目标分支名称',
            },
            title: {
              type: 'string',
              description: 'MR 标题',
            },
            description: {
              type: 'string',
              description: 'MR 描述内容',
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
            removeSourceBranch: {
              type: 'boolean',
              description: '合并后是否删除源分支',
            },
            squash: {
              type: 'boolean',
              description: '是否压缩提交',
            },
            draft: {
              type: 'boolean',
              description: '是否为草稿 MR',
            },
          },
          required: ['projectId', 'sourceBranch', 'targetBranch', 'title'],
        },
      },
      {
        name: 'gitlab_mr_update',
        description: '更新 GitLab Merge Request',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: {
              type: 'string',
              description: '项目 ID 或项目路径',
            },
            mrIid: {
              type: 'number',
              description: 'Merge Request 内部 ID（IID）',
            },
            title: {
              type: 'string',
              description: '新的 MR 标题',
            },
            description: {
              type: 'string',
              description: '新的 MR 描述内容',
            },
            targetBranch: {
              type: 'string',
              description: '新的目标分支',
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
            stateEvent: {
              type: 'string',
              enum: ['close', 'reopen'],
              description: '状态变更事件',
            },
            removeSourceBranch: {
              type: 'boolean',
              description: '合并后是否删除源分支',
            },
            squash: {
              type: 'boolean',
              description: '是否压缩提交',
            },
            discussionLocked: {
              type: 'boolean',
              description: '是否锁定讨论',
            },
          },
          required: ['projectId', 'mrIid'],
        },
      },
      {
        name: 'gitlab_mr_accept',
        description: '合并 GitLab Merge Request',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: {
              type: 'string',
              description: '项目 ID 或项目路径',
            },
            mrIid: {
              type: 'number',
              description: 'Merge Request 内部 ID（IID）',
            },
            mergeCommitMessage: {
              type: 'string',
              description: '合并提交消息',
            },
            squashCommitMessage: {
              type: 'string',
              description: '压缩提交消息',
            },
            squash: {
              type: 'boolean',
              description: '是否压缩提交',
            },
            shouldRemoveSourceBranch: {
              type: 'boolean',
              description: '是否删除源分支',
            },
            mergeWhenPipelineSucceeds: {
              type: 'boolean',
              description: '管道成功时自动合并',
            },
          },
          required: ['projectId', 'mrIid'],
        },
      },
      {
        name: 'gitlab_mr_close',
        description: '关闭 GitLab Merge Request',
        inputSchema: {
          type: 'object',
          properties: {
            projectId: {
              type: 'string',
              description: '项目 ID 或项目路径',
            },
            mrIid: {
              type: 'number',
              description: 'Merge Request 内部 ID（IID）',
            },
          },
          required: ['projectId', 'mrIid'],
        },
      },
    ];
  }

  async handleToolCall(name: string, args: Record<string, unknown>): Promise<unknown> {
    logger.info(`调用 MR 工具: ${name}`, { args });

    switch (name) {
      case 'gitlab_mr_get':
        return this.getMergeRequest(args);
      case 'gitlab_mr_list':
        return this.listMergeRequests(args);
      case 'gitlab_mr_create':
        return this.createMergeRequest(args);
      case 'gitlab_mr_update':
        return this.updateMergeRequest(args);
      case 'gitlab_mr_accept':
        return this.acceptMergeRequest(args);
      case 'gitlab_mr_close':
        return this.closeMergeRequest(args);
      default:
        throw new Error(`未知的 MR 工具: ${name}`);
    }
  }

  private async getMergeRequest(args: Record<string, unknown>): Promise<unknown> {
    const request = GetMergeRequestSchema.parse(args);
    return mergeRequestApi.getMergeRequest(request);
  }

  private async listMergeRequests(args: Record<string, unknown>): Promise<unknown> {
    const parsed = ListMergeRequestsSchema.parse(args);
    // Map camelCase to snake_case for GitLab API
    const request: any = { projectId: parsed.projectId };
    if (parsed.state !== undefined) request.state = parsed.state;
    if (parsed.labels !== undefined) request.labels = parsed.labels;
    if (parsed.sort !== undefined) request.sort = parsed.sort;
    if (parsed.orderBy !== undefined) request.order_by = parsed.orderBy;
    if (parsed.milestone !== undefined) request.milestone = parsed.milestone;
    if (parsed.assigneeId !== undefined) request.assignee_id = parsed.assigneeId;
    if (parsed.authorId !== undefined) request.author_id = parsed.authorId;
    if (parsed.sourceBranch !== undefined) request.source_branch = parsed.sourceBranch;
    if (parsed.targetBranch !== undefined) request.target_branch = parsed.targetBranch;
    if (parsed.search !== undefined) request.search = parsed.search;
    if (parsed.createdAfter !== undefined) request.created_after = parsed.createdAfter;
    if (parsed.createdBefore !== undefined) request.created_before = parsed.createdBefore;
    if (parsed.updatedAfter !== undefined) request.updated_after = parsed.updatedAfter;
    if (parsed.updatedBefore !== undefined) request.updated_before = parsed.updatedBefore;
    if (parsed.perPage !== undefined) request.per_page = parsed.perPage;
    if (parsed.page !== undefined) request.page = parsed.page;
    return mergeRequestApi.listMergeRequests(request);
  }

  private async createMergeRequest(args: Record<string, unknown>): Promise<unknown> {
    const parsed = CreateMergeRequestSchema.parse(args);
    // Map camelCase to snake_case for GitLab API
    const request: any = {
      projectId: parsed.projectId,
      source_branch: parsed.sourceBranch,
      target_branch: parsed.targetBranch,
      title: parsed.title,
    };
    if (parsed.description !== undefined) request.description = parsed.description;
    if (parsed.assigneeIds !== undefined) request.assignee_ids = parsed.assigneeIds;
    if (parsed.labelIds !== undefined) request.label_ids = parsed.labelIds;
    if (parsed.labels !== undefined) request.labels = parsed.labels;
    if (parsed.milestoneId !== undefined) request.milestone_id = parsed.milestoneId;
    if (parsed.removeSourceBranch !== undefined) request.remove_source_branch = parsed.removeSourceBranch;
    if (parsed.squash !== undefined) request.squash = parsed.squash;
    if (parsed.draft !== undefined) request.draft = parsed.draft;
    return mergeRequestApi.createMergeRequest(request);
  }

  private async updateMergeRequest(args: Record<string, unknown>): Promise<unknown> {
    const parsed = UpdateMergeRequestSchema.parse(args);
    // Map camelCase to snake_case for GitLab API
    const request: any = { projectId: parsed.projectId, mrIid: parsed.mrIid };
    if (parsed.title !== undefined) request.title = parsed.title;
    if (parsed.description !== undefined) request.description = parsed.description;
    if (parsed.targetBranch !== undefined) request.target_branch = parsed.targetBranch;
    if (parsed.assigneeIds !== undefined) request.assignee_ids = parsed.assigneeIds;
    if (parsed.labelIds !== undefined) request.label_ids = parsed.labelIds;
    if (parsed.labels !== undefined) request.labels = parsed.labels;
    if (parsed.milestoneId !== undefined) request.milestone_id = parsed.milestoneId;
    if (parsed.stateEvent !== undefined) request.state_event = parsed.stateEvent;
    if (parsed.removeSourceBranch !== undefined) request.remove_source_branch = parsed.removeSourceBranch;
    if (parsed.squash !== undefined) request.squash = parsed.squash;
    if (parsed.discussionLocked !== undefined) request.discussion_locked = parsed.discussionLocked;
    return mergeRequestApi.updateMergeRequest(request);
  }

  private async acceptMergeRequest(args: Record<string, unknown>): Promise<unknown> {
    const parsed = AcceptMergeRequestSchema.parse(args);
    // Map camelCase to snake_case for GitLab API
    const request: any = { projectId: parsed.projectId, mrIid: parsed.mrIid };
    if (parsed.mergeCommitMessage !== undefined) request.merge_commit_message = parsed.mergeCommitMessage;
    if (parsed.squashCommitMessage !== undefined) request.squash_commit_message = parsed.squashCommitMessage;
    if (parsed.squash !== undefined) request.squash = parsed.squash;
    if (parsed.shouldRemoveSourceBranch !== undefined) request.should_remove_source_branch = parsed.shouldRemoveSourceBranch;
    if (parsed.mergeWhenPipelineSucceeds !== undefined) request.merge_when_pipeline_succeeds = parsed.mergeWhenPipelineSucceeds;
    return mergeRequestApi.acceptMergeRequest(request);
  }

  private async closeMergeRequest(args: Record<string, unknown>): Promise<unknown> {
    const request = CloseMergeRequestSchema.parse(args);
    return mergeRequestApi.closeMergeRequest(request.projectId, request.mrIid);
  }
}

export const mergeRequestTools = new MergeRequestTools();