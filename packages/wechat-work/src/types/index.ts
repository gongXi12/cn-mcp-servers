// 企业微信 API 响应类型
export interface WechatWorkResponse<T> {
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
export interface WechatWorkMessage {
  msgtype: string;
  msgid: string;
  create_time: number;
  from_user: string;
  to_user: string[];
  to_party: string[];
  to_tag: string[];
  agent_id: number;
  text: {
    content: string;
  };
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
