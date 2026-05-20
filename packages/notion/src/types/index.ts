// Notion API 响应类型
export interface NotionResponse<T> {
  object: string;
  data?: T;
  next_cursor: string | null;
  has_more: boolean;
}

// Notion 分页类型
export interface PaginationParams {
  start_cursor?: string;
  page_size?: number;
}

// 数据库类型
export interface NotionDatabase {
  id: string;
  title: RichTextItem[];
  description: RichTextItem[];
  properties: Record<string, DatabaseProperty>;
  is_inline: boolean;
  created_time: string;
  last_edited_time: string;
  url: string;
}

export interface RichTextItem {
  type: string;
  text?: {
    content: string;
    link?: { url: string } | null;
  };
  plain_text?: string;
}

export interface DatabaseProperty {
  id: string;
  type: string;
  name: string;
  select?: {
    options: Array<{
      id: string;
      name: string;
      color: string;
    }>;
  };
  multi_select?: {
    options: Array<{
      id: string;
      name: string;
      color: string;
    }>;
  };
  formula?: {
    expression: string;
  };
  rollup?: {
    relation_property_name: string;
    rollup_property_name: string;
    function: string;
  };
  number?: {
    format: string;
  };
  status?: {
    options: Array<{
      id: string;
      name: string;
      color: string;
    }>;
    groups: Array<{
      id: string;
      name: string;
      color: string;
      option_ids: string[];
    }>;
  };
}

export interface CreateDatabaseRequest {
  parent: {
    type: string;
    page_id?: string;
    workspace?: boolean;
  };
  title?: RichTextItem[];
  properties?: Record<string, unknown>;
  is_inline?: boolean;
  icon?: {
    type: string;
    emoji?: string;
  };
  cover?: {
    type: string;
    external?: {
      url: string;
    };
  };
}

// 页面类型
export interface NotionPage {
  id: string;
  created_time: string;
  last_edited_time: string;
  parent: {
    type: string;
    database_id?: string;
    page_id?: string;
    workspace?: boolean;
  };
  properties: Record<string, PageProperty>;
  icon?: {
    type: string;
    emoji?: string;
  };
  cover?: {
    type: string;
    external?: {
      url: string;
    };
  };
  url: string;
}

export interface PageProperty {
  id: string;
  type: string;
  title?: RichTextItem[];
  rich_text?: RichTextItem[];
  number?: number | null;
  select?: {
    id: string;
    name: string;
    color: string;
  } | null;
  multi_select?: Array<{
    id: string;
    name: string;
    color: string;
  }>;
  date?: {
    start: string;
    end: string | null;
    time_zone?: string;
  } | null;
  checkbox?: boolean;
  url?: string | null;
  email?: string | null;
  phone_number?: string | null;
  status?: {
    id: string;
    name: string;
    color: string;
  };
}

export interface CreatePageRequest {
  parent: {
    type: string;
    database_id?: string;
    page_id?: string;
  };
  properties?: Record<string, unknown>;
  children?: Block[];
  icon?: {
    type: string;
    emoji?: string;
  };
  cover?: {
    type: string;
    external?: {
      url: string;
    };
  };
}

// 块类型
export interface Block {
  object: string;
  id: string;
  type: string;
  created_time: string;
  last_edited_time: string;
  [key: string]: unknown;
}

export interface AppendBlocksRequest {
  block_id: string;
  children: Array<{
    object?: string;
    type: string;
    [key: string]: unknown;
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
