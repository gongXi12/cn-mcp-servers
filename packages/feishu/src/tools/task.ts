import { z } from 'zod';
import { taskApi } from '../api/task';
import { logger } from '../utils/logger';
import { ToolDefinition, ToolHandler } from '../types';

const CreateTaskSchema = z.object({
  summary: z.string().min(1),
  description: z.string().optional(),
  due: z.object({
    timestamp: z.string().min(1),
    timezone: z.string().optional(),
  }).optional(),
  members: z.array(z.object({
    id: z.string().min(1),
    type: z.literal('user'),
    role: z.enum(['assignee', 'follower']),
  })).optional(),
  origin: z.object({
    platform_i18n_name: z.record(z.string()),
    href: z.object({
      url: z.string().url(),
      title: z.string(),
    }).optional(),
  }).optional(),
  customComplete: z.object({
    platform_i18n_name: z.record(z.string()),
    href: z.object({
      url: z.string().url(),
      title: z.string(),
    }).optional(),
  }).optional(),
  repeatRule: z.string().optional(),
  tasklists: z.array(z.object({
    tasklist_guid: z.string().min(1),
    section_guid: z.string().optional(),
  })).optional(),
});

const GetTaskSchema = z.object({
  taskId: z.string().min(1),
});

const ListTasksSchema = z.object({
  pageToken: z.string().optional(),
  pageSize: z.number().int().positive().optional(),
});

const UpdateTaskSchema = z.object({
  taskId: z.string().min(1),
  summary: z.string().min(1).optional(),
  description: z.string().optional(),
  due: z.object({
    timestamp: z.string().min(1),
    timezone: z.string().optional(),
  }).optional(),
  members: z.array(z.object({
    id: z.string().min(1),
    type: z.literal('user'),
    role: z.enum(['assignee', 'follower']),
  })).optional(),
  origin: z.object({
    platform_i18n_name: z.record(z.string()),
    href: z.object({
      url: z.string().url(),
      title: z.string(),
    }).optional(),
  }).optional(),
  customComplete: z.object({
    platform_i18n_name: z.record(z.string()),
    href: z.object({
      url: z.string().url(),
      title: z.string(),
    }).optional(),
  }).optional(),
  repeatRule: z.string().optional(),
  tasklists: z.array(z.object({
    tasklist_guid: z.string().min(1),
    section_guid: z.string().optional(),
  })).optional(),
});

const DeleteTaskSchema = z.object({
  taskId: z.string().min(1),
});

const CompleteTaskSchema = z.object({
  taskId: z.string().min(1),
});

export class TaskTools implements ToolHandler {
  getTools(): ToolDefinition[] {
    return [
      {
        name: 'feishu_task_create',
        description: '创建飞书任务',
        inputSchema: {
          type: 'object',
          properties: {
            summary: {
              type: 'string',
              description: '任务标题',
            },
            description: {
              type: 'string',
              description: '任务描述',
            },
            due: {
              type: 'object',
              properties: {
                timestamp: {
                  type: 'string',
                  description: '截止时间戳（秒）',
                },
                timezone: {
                  type: 'string',
                  description: '时区',
                },
              },
              required: ['timestamp'],
            },
            members: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: {
                    type: 'string',
                    description: '用户 ID',
                  },
                  type: {
                    type: 'string',
                    enum: ['user'],
                    description: '成员类型',
                  },
                  role: {
                    type: 'string',
                    enum: ['assignee', 'follower'],
                    description: '成员角色',
                  },
                },
                required: ['id', 'type', 'role'],
              },
              description: '任务成员列表',
            },
            origin: {
              type: 'object',
              properties: {
                platform_i18n_name: {
                  type: 'object',
                  description: '平台国际化名称',
                },
                href: {
                  type: 'object',
                  properties: {
                    url: {
                      type: 'string',
                      description: '链接 URL',
                    },
                    title: {
                      type: 'string',
                      description: '链接标题',
                    },
                  },
                },
              },
              required: ['platform_i18n_name'],
            },
            customComplete: {
              type: 'object',
              properties: {
                platform_i18n_name: {
                  type: 'object',
                  description: '平台国际化名称',
                },
                href: {
                  type: 'object',
                  properties: {
                    url: {
                      type: 'string',
                      description: '链接 URL',
                    },
                    title: {
                      type: 'string',
                      description: '链接标题',
                    },
                  },
                },
              },
              required: ['platform_i18n_name'],
            },
            repeatRule: {
              type: 'string',
              description: '重复规则',
            },
            tasklists: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  tasklist_guid: {
                    type: 'string',
                    description: '任务列表 GUID',
                  },
                  section_guid: {
                    type: 'string',
                    description: '分组 GUID',
                  },
                },
                required: ['tasklist_guid'],
              },
              description: '任务列表',
            },
          },
          required: ['summary'],
        },
      },
      {
        name: 'feishu_task_get',
        description: '获取飞书任务详情',
        inputSchema: {
          type: 'object',
          properties: {
            taskId: {
              type: 'string',
              description: '任务 ID',
            },
          },
          required: ['taskId'],
        },
      },
      {
        name: 'feishu_task_list',
        description: '获取飞书任务列表',
        inputSchema: {
          type: 'object',
          properties: {
            pageToken: {
              type: 'string',
              description: '分页标记',
            },
            pageSize: {
              type: 'number',
              description: '每页数量',
            },
          },
        },
      },
      {
        name: 'feishu_task_update',
        description: '更新飞书任务',
        inputSchema: {
          type: 'object',
          properties: {
            taskId: {
              type: 'string',
              description: '任务 ID',
            },
            summary: {
              type: 'string',
              description: '新的任务标题',
            },
            description: {
              type: 'string',
              description: '新的任务描述',
            },
            due: {
              type: 'object',
              properties: {
                timestamp: {
                  type: 'string',
                  description: '截止时间戳（秒）',
                },
                timezone: {
                  type: 'string',
                  description: '时区',
                },
              },
            },
            members: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: {
                    type: 'string',
                    description: '用户 ID',
                  },
                  type: {
                    type: 'string',
                    enum: ['user'],
                    description: '成员类型',
                  },
                  role: {
                    type: 'string',
                    enum: ['assignee', 'follower'],
                    description: '成员角色',
                  },
                },
              },
            },
            origin: {
              type: 'object',
              properties: {
                platform_i18n_name: {
                  type: 'object',
                  description: '平台国际化名称',
                },
                href: {
                  type: 'object',
                  properties: {
                    url: {
                      type: 'string',
                      description: '链接 URL',
                    },
                    title: {
                      type: 'string',
                      description: '链接标题',
                    },
                  },
                },
              },
            },
            customComplete: {
              type: 'object',
              properties: {
                platform_i18n_name: {
                  type: 'object',
                  description: '平台国际化名称',
                },
                href: {
                  type: 'object',
                  properties: {
                    url: {
                      type: 'string',
                      description: '链接 URL',
                    },
                    title: {
                      type: 'string',
                      description: '链接标题',
                    },
                  },
                },
              },
            },
            repeatRule: {
              type: 'string',
              description: '重复规则',
            },
            tasklists: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  tasklist_guid: {
                    type: 'string',
                    description: '任务列表 GUID',
                  },
                  section_guid: {
                    type: 'string',
                    description: '分组 GUID',
                  },
                },
              },
            },
          },
          required: ['taskId'],
        },
      },
      {
        name: 'feishu_task_delete',
        description: '删除飞书任务',
        inputSchema: {
          type: 'object',
          properties: {
            taskId: {
              type: 'string',
              description: '任务 ID',
            },
          },
          required: ['taskId'],
        },
      },
      {
        name: 'feishu_task_complete',
        description: '完成飞书任务',
        inputSchema: {
          type: 'object',
          properties: {
            taskId: {
              type: 'string',
              description: '任务 ID',
            },
          },
          required: ['taskId'],
        },
      },
    ];
  }

  async handleToolCall(name: string, args: Record<string, unknown>): Promise<unknown> {
    logger.info(`调用任务工具: ${name}`, { args });

    switch (name) {
      case 'feishu_task_create':
        return this.createTask(args);
      case 'feishu_task_get':
        return this.getTask(args);
      case 'feishu_task_list':
        return this.listTasks(args);
      case 'feishu_task_update':
        return this.updateTask(args);
      case 'feishu_task_delete':
        return this.deleteTask(args);
      case 'feishu_task_complete':
        return this.completeTask(args);
      default:
        throw new Error(`未知的任务工具: ${name}`);
    }
  }

  private async createTask(args: Record<string, unknown>): Promise<unknown> {
    const request = CreateTaskSchema.parse(args);
    return taskApi.createTask(request);
  }

  private async getTask(args: Record<string, unknown>): Promise<unknown> {
    const request = GetTaskSchema.parse(args);
    return taskApi.getTask(request);
  }

  private async listTasks(args: Record<string, unknown>): Promise<unknown> {
    const request = ListTasksSchema.parse(args);
    return taskApi.listTasks(request);
  }

  private async updateTask(args: Record<string, unknown>): Promise<unknown> {
    const request = UpdateTaskSchema.parse(args);
    return taskApi.updateTask(request);
  }

  private async deleteTask(args: Record<string, unknown>): Promise<unknown> {
    const request = DeleteTaskSchema.parse(args);
    return taskApi.deleteTask(request);
  }

  private async completeTask(args: Record<string, unknown>): Promise<unknown> {
    const request = CompleteTaskSchema.parse(args);
    return taskApi.completeTask(request);
  }
}
