import { z } from 'zod';
import { calendarApi } from '../api/calendar';
import { logger } from '../utils/logger';
import { ToolDefinition, ToolHandler } from '../types';

const CreateCalendarSchema = z.object({
  summary: z.string().min(1),
  description: z.string().optional(),
  color: z.number().int().min(0).max(49).optional(),
  permissions: z.enum(['private', 'show_only_free_busy', 'public']).optional(),
});

const GetCalendarSchema = z.object({
  calendarId: z.string().min(1),
});

const ListCalendarsSchema = z.object({
  pageToken: z.string().optional(),
  pageSize: z.number().int().positive().optional(),
});

const UpdateCalendarSchema = z.object({
  calendarId: z.string().min(1),
  summary: z.string().min(1).optional(),
  description: z.string().optional(),
  color: z.number().int().min(0).max(49).optional(),
  permissions: z.enum(['private', 'show_only_free_busy', 'public']).optional(),
});

const DeleteCalendarSchema = z.object({
  calendarId: z.string().min(1),
});

const CreateEventSchema = z.object({
  calendarId: z.string().min(1),
  summary: z.string().min(1),
  description: z.string().optional(),
  startTime: z.object({
    timestamp: z.string().min(1),
    timezone: z.string().optional(),
  }),
  endTime: z.object({
    timestamp: z.string().min(1),
    timezone: z.string().optional(),
  }),
  attendees: z.array(z.object({
    type: z.enum(['user', 'group', 'resource']),
    id: z.string().min(1),
  })).optional(),
  location: z.object({
    name: z.string().min(1),
    address: z.string().optional(),
  }).optional(),
  reminders: z.array(z.object({
    minutes: z.number().int().positive(),
  })).optional(),
});

const GetEventSchema = z.object({
  calendarId: z.string().min(1),
  eventId: z.string().min(1),
});

const ListEventsSchema = z.object({
  calendarId: z.string().min(1),
  startTime: z.string().optional(),
  endTime: z.string().optional(),
  pageToken: z.string().optional(),
  pageSize: z.number().int().positive().optional(),
});

const UpdateEventSchema = z.object({
  calendarId: z.string().min(1),
  eventId: z.string().min(1),
  summary: z.string().min(1).optional(),
  description: z.string().optional(),
  startTime: z.object({
    timestamp: z.string().min(1),
    timezone: z.string().optional(),
  }).optional(),
  endTime: z.object({
    timestamp: z.string().min(1),
    timezone: z.string().optional(),
  }).optional(),
  attendees: z.array(z.object({
    type: z.enum(['user', 'group', 'resource']),
    id: z.string().min(1),
  })).optional(),
  location: z.object({
    name: z.string().min(1),
    address: z.string().optional(),
  }).optional(),
  reminders: z.array(z.object({
    minutes: z.number().int().positive(),
  })).optional(),
});

const DeleteEventSchema = z.object({
  calendarId: z.string().min(1),
  eventId: z.string().min(1),
});

export class CalendarTools implements ToolHandler {
  getTools(): ToolDefinition[] {
    return [
      {
        name: 'feishu_calendar_create',
        description: '创建飞书日历',
        inputSchema: {
          type: 'object',
          properties: {
            summary: {
              type: 'string',
              description: '日历名称',
            },
            description: {
              type: 'string',
              description: '日历描述',
            },
            color: {
              type: 'number',
              description: '日历颜色（0-49）',
            },
            permissions: {
              type: 'string',
              enum: ['private', 'show_only_free_busy', 'public'],
              description: '日历权限',
            },
          },
          required: ['summary'],
        },
      },
      {
        name: 'feishu_calendar_get',
        description: '获取飞书日历详情',
        inputSchema: {
          type: 'object',
          properties: {
            calendarId: {
              type: 'string',
              description: '日历 ID',
            },
          },
          required: ['calendarId'],
        },
      },
      {
        name: 'feishu_calendar_list',
        description: '获取飞书日历列表',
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
        name: 'feishu_calendar_update',
        description: '更新飞书日历',
        inputSchema: {
          type: 'object',
          properties: {
            calendarId: {
              type: 'string',
              description: '日历 ID',
            },
            summary: {
              type: 'string',
              description: '新的日历名称',
            },
            description: {
              type: 'string',
              description: '新的日历描述',
            },
            color: {
              type: 'number',
              description: '新的日历颜色（0-49）',
            },
            permissions: {
              type: 'string',
              enum: ['private', 'show_only_free_busy', 'public'],
              description: '新的日历权限',
            },
          },
          required: ['calendarId'],
        },
      },
      {
        name: 'feishu_calendar_delete',
        description: '删除飞书日历',
        inputSchema: {
          type: 'object',
          properties: {
            calendarId: {
              type: 'string',
              description: '日历 ID',
            },
          },
          required: ['calendarId'],
        },
      },
      {
        name: 'feishu_calendar_event_create',
        description: '创建飞书日程',
        inputSchema: {
          type: 'object',
          properties: {
            calendarId: {
              type: 'string',
              description: '日历 ID',
            },
            summary: {
              type: 'string',
              description: '日程名称',
            },
            description: {
              type: 'string',
              description: '日程描述',
            },
            startTime: {
              type: 'object',
              properties: {
                timestamp: {
                  type: 'string',
                  description: '开始时间戳（秒）',
                },
                timezone: {
                  type: 'string',
                  description: '时区',
                },
              },
              required: ['timestamp'],
            },
            endTime: {
              type: 'object',
              properties: {
                timestamp: {
                  type: 'string',
                  description: '结束时间戳（秒）',
                },
                timezone: {
                  type: 'string',
                  description: '时区',
                },
              },
              required: ['timestamp'],
            },
            attendees: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: {
                    type: 'string',
                    enum: ['user', 'group', 'resource'],
                  },
                  id: {
                    type: 'string',
                  },
                },
                required: ['type', 'id'],
              },
              description: '参与者列表',
            },
            location: {
              type: 'object',
              properties: {
                name: {
                  type: 'string',
                },
                address: {
                  type: 'string',
                },
              },
              required: ['name'],
            },
            reminders: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  minutes: {
                    type: 'number',
                  },
                },
                required: ['minutes'],
              },
              description: '提醒列表',
            },
          },
          required: ['calendarId', 'summary', 'startTime', 'endTime'],
        },
      },
      {
        name: 'feishu_calendar_event_get',
        description: '获取飞书日程详情',
        inputSchema: {
          type: 'object',
          properties: {
            calendarId: {
              type: 'string',
              description: '日历 ID',
            },
            eventId: {
              type: 'string',
              description: '日程 ID',
            },
          },
          required: ['calendarId', 'eventId'],
        },
      },
      {
        name: 'feishu_calendar_event_list',
        description: '获取飞书日程列表',
        inputSchema: {
          type: 'object',
          properties: {
            calendarId: {
              type: 'string',
              description: '日历 ID',
            },
            startTime: {
              type: 'string',
              description: '开始时间戳（秒）',
            },
            endTime: {
              type: 'string',
              description: '结束时间戳（秒）',
            },
            pageToken: {
              type: 'string',
              description: '分页标记',
            },
            pageSize: {
              type: 'number',
              description: '每页数量',
            },
          },
          required: ['calendarId'],
        },
      },
      {
        name: 'feishu_calendar_event_update',
        description: '更新飞书日程',
        inputSchema: {
          type: 'object',
          properties: {
            calendarId: {
              type: 'string',
              description: '日历 ID',
            },
            eventId: {
              type: 'string',
              description: '日程 ID',
            },
            summary: {
              type: 'string',
              description: '新的日程名称',
            },
            description: {
              type: 'string',
              description: '新的日程描述',
            },
            startTime: {
              type: 'object',
              properties: {
                timestamp: {
                  type: 'string',
                  description: '开始时间戳（秒）',
                },
                timezone: {
                  type: 'string',
                  description: '时区',
                },
              },
            },
            endTime: {
              type: 'object',
              properties: {
                timestamp: {
                  type: 'string',
                  description: '结束时间戳（秒）',
                },
                timezone: {
                  type: 'string',
                  description: '时区',
                },
              },
            },
            attendees: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: {
                    type: 'string',
                    enum: ['user', 'group', 'resource'],
                  },
                  id: {
                    type: 'string',
                  },
                },
              },
            },
            location: {
              type: 'object',
              properties: {
                name: {
                  type: 'string',
                },
                address: {
                  type: 'string',
                },
              },
            },
            reminders: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  minutes: {
                    type: 'number',
                  },
                },
              },
            },
          },
          required: ['calendarId', 'eventId'],
        },
      },
      {
        name: 'feishu_calendar_event_delete',
        description: '删除飞书日程',
        inputSchema: {
          type: 'object',
          properties: {
            calendarId: {
              type: 'string',
              description: '日历 ID',
            },
            eventId: {
              type: 'string',
              description: '日程 ID',
            },
          },
          required: ['calendarId', 'eventId'],
        },
      },
    ];
  }

  async handleToolCall(name: string, args: Record<string, unknown>): Promise<unknown> {
    logger.info(`调用日程工具: ${name}`, { args });

    switch (name) {
      case 'feishu_calendar_create':
        return this.createCalendar(args);
      case 'feishu_calendar_get':
        return this.getCalendar(args);
      case 'feishu_calendar_list':
        return this.listCalendars(args);
      case 'feishu_calendar_update':
        return this.updateCalendar(args);
      case 'feishu_calendar_delete':
        return this.deleteCalendar(args);
      case 'feishu_calendar_event_create':
        return this.createEvent(args);
      case 'feishu_calendar_event_get':
        return this.getEvent(args);
      case 'feishu_calendar_event_list':
        return this.listEvents(args);
      case 'feishu_calendar_event_update':
        return this.updateEvent(args);
      case 'feishu_calendar_event_delete':
        return this.deleteEvent(args);
      default:
        throw new Error(`未知的日程工具: ${name}`);
    }
  }

  private async createCalendar(args: Record<string, unknown>): Promise<unknown> {
    const request = CreateCalendarSchema.parse(args);
    return calendarApi.createCalendar(request);
  }

  private async getCalendar(args: Record<string, unknown>): Promise<unknown> {
    const request = GetCalendarSchema.parse(args);
    return calendarApi.getCalendar(request);
  }

  private async listCalendars(args: Record<string, unknown>): Promise<unknown> {
    const request = ListCalendarsSchema.parse(args);
    return calendarApi.listCalendars(request);
  }

  private async updateCalendar(args: Record<string, unknown>): Promise<unknown> {
    const request = UpdateCalendarSchema.parse(args);
    return calendarApi.updateCalendar(request);
  }

  private async deleteCalendar(args: Record<string, unknown>): Promise<unknown> {
    const request = DeleteCalendarSchema.parse(args);
    return calendarApi.deleteCalendar(request);
  }

  private async createEvent(args: Record<string, unknown>): Promise<unknown> {
    const request = CreateEventSchema.parse(args);
    return calendarApi.createEvent(request);
  }

  private async getEvent(args: Record<string, unknown>): Promise<unknown> {
    const request = GetEventSchema.parse(args);
    return calendarApi.getEvent(request);
  }

  private async listEvents(args: Record<string, unknown>): Promise<unknown> {
    const request = ListEventsSchema.parse(args);
    return calendarApi.listEvents(request);
  }

  private async updateEvent(args: Record<string, unknown>): Promise<unknown> {
    const request = UpdateEventSchema.parse(args);
    return calendarApi.updateEvent(request);
  }

  private async deleteEvent(args: Record<string, unknown>): Promise<unknown> {
    const request = DeleteEventSchema.parse(args);
    return calendarApi.deleteEvent(request);
  }
}
