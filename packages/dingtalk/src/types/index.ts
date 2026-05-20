// 钉钉 API 响应类型
export interface DingtalkResponse<T> {
  errcode: number;
  errmsg: string;
  data: T;
}

// 分页类型
export interface PageToken {
  next_cursor: string;
  has_more: boolean;
}

// 消息类型
export interface DingtalkMessage {
  msgtype: string;
  msgid: string;
  create_at: number;
  sender_nick: string;
  sender_id: {
    dingtalk_id: string;
    userid: string;
  };
  chat_id: string;
  sender_corp_id: string;
}

// 群组类型
export interface DingtalkChat {
  chat_id: string;
  name: string;
  owner: string;
  member_count: number;
  max_member_count: number;
  icon: string;
  description: string;
  chat_create_time: number;
  chat_update_time: number;
  owner_user_id: string;
  group_notice: {
    notice_id: string;
    notice_text: string;
  };
}

// 待办类型
export interface DingtalkTodo {
  id: number;
  subject: string;
  body: string;
  due_time: string;
  creator_user_id: string;
  created_at: string;
  updated_at: string;
  source: string;
  biz_id: string;
  biz_type: number;
  notify_type: string;
  notify_options: {
    remind_type: string;
    remind_behavior: string;
  };
}

// 日程类型
export interface DingtalkSchedule {
  id: string;
  organizer_user_id: string;
  summary: string;
  description: string;
  start_time: {
    date: string;
    timezone: string;
  };
  end_time: {
    date: string;
    timezone: string;
  };
  recurrence: string;
  locations: Array<{
    name: string;
    address: string;
  }>;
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
