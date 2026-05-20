// 飞书 API 响应类型
export interface FeishuResponse<T> {
  code: number;
  msg: string;
  data: T;
}

// 分页类型
export interface PageToken {
  page_token: string;
  has_more: boolean;
}

// 消息类型
export interface FeishuMessage {
  message_id: string;
  root_id: string;
  parent_id: string;
  thread_id: string;
  msg_type: string;
  create_time: string;
  update_time: string;
  deleted: boolean;
  updated: boolean;
  chat_id: string;
  sender: {
    id: string;
    id_type: string;
    sender_type: string;
    tenant_key: string;
  };
  body: {
    content: string;
  };
}

// 文档类型
export interface FeishuDocument {
  document_id: string;
  revision_id: string;
  title: string;
  folder_token: string;
  url: string;
}

// 日历事件类型
export interface CalendarEvent {
  event_id: string;
  organizer_calendar_id: string;
  summary: string;
  description: string;
  start_time: {
    date: string;
    timestamp: string;
    timezone: string;
  };
  end_time: {
    date: string;
    timestamp: string;
    timezone: string;
  };
  status: string;
}

// 任务类型
export interface FeishuTask {
  guid: string;
  summary: string;
  description: string;
  due: {
    timestamp: string;
    is_all_day: boolean;
  };
  members: TaskMember[];
  origin: {
    platform_i18n_name: string;
    url: string;
  };
  repeat_rule: string;
}

export interface TaskMember {
  id: string;
  type: 'user' | 'chat' | 'email' | 'openchat';
  role: 'assignee' | 'follower';
}

// 工具接口定义
export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export interface ToolHandler {
  getTools(): ToolDefinition[];
  handleToolCall(name: string, args: Record<string, unknown>): Promise<unknown>;
}
