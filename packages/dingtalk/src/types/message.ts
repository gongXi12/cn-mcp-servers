// 钉钉消息类型定义

export interface SendMessageRequest {
  chatId: string;
  msgType: 'text' | 'link' | 'markdown' | 'actionCard' | 'feedCard';
  content: string;
  at?: {
    atUserIds?: string[];
    isAtAll?: boolean;
  };
}

export interface SendMessageResponse {
  msgId: string;
  createAt: number;
  success: boolean;
}

export interface GetMessageRequest {
  messageId: string;
}

export interface GetMessageResponse {
  msgId: string;
  msgType: string;
  content: string;
  createAt: number;
  sender: {
    dingtalkId: string;
    staffCode: string;
    nick: string;
  };
  chatId: string;
}

export interface ListMessagesRequest {
  chatId: string;
  startTime?: string;
  endTime?: string;
  sortOrder?: 'asc' | 'desc';
  maxResults?: number;
  nextToken?: string;
}

export interface ListMessagesResponse {
  messages: GetMessageResponse[];
  nextToken?: string;
  hasMore: boolean;
}

export interface RecallMessageRequest {
  messageId: string;
}

export interface RecallMessageResponse {
  success: boolean;
  msgId: string;
}
