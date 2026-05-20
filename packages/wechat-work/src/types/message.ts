// 企业微信消息类型定义

export interface SendMessageRequest {
  toUser?: string;
  toParty?: string;
  toTag?: string;
  agentId?: string;
  msgType: 'text' | 'image' | 'voice' | 'video' | 'file' | 'textcard' | 'news' | 'mpnews' | 'markdown';
  content: string;
  safe?: number;
  enableIdTrans?: number;
  enableDuplicateCheck?: number;
  duplicateCheckInterval?: number;
}

export interface SendMessageResponse {
  msgId: string;
  invalidUser?: string;
  invalidParty?: string;
  invalidTag?: string;
  unlicensedUser?: string;
  failedBatchuser?: string;
  success: boolean;
}

export interface GetMessageRequest {
  messageId: string;
}

export interface GetMessageResponse {
  msgId: string;
  msgType: string;
  content: string;
  createTime: number;
  fromUser: string;
  toUser: string[];
  agentId: number;
}

export interface RecallMessageRequest {
  messageId: string;
}

export interface RecallMessageResponse {
  success: boolean;
  msgId: string;
}
