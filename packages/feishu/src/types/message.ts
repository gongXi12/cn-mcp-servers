export interface SendMessageRequest {
  receiveIdType: 'open_id' | 'user_id' | 'union_id' | 'email' | 'chat_id';
  receiveId: string;
  msgType: 'text' | 'post' | 'image' | 'interactive' | 'share_chat' | 'share_user';
  content: string;
  uuid?: string;
}

export interface SendMessageResponse {
  messageId: string;
  rootId?: string;
  parentId?: string;
  createTime: string;
  updateTime: string;
  chatId: string;
  msgType: string;
  content: string;
}

export interface GetMessageRequest {
  messageId: string;
}

export interface GetMessageResponse {
  messageId: string;
  rootId?: string;
  parentId?: string;
  createTime: string;
  updateTime: string;
  chatId: string;
  msgType: string;
  content: string;
  sender: {
    senderType: string;
    senderId: string;
    tenantKey: string;
  };
}

export interface ListMessagesRequest {
  containerIdType: 'chat';
  containerId: string;
  startTime?: string;
  endTime?: string;
  sortOrder?: 'asc' | 'desc';
  pageToken?: string;
  pageSize?: number;
}

export interface ListMessagesResponse {
  items: GetMessageResponse[];
  pageToken?: string;
  hasMore: boolean;
}

export interface ReplyMessageRequest {
  messageId: string;
  msgType: 'text' | 'post' | 'image' | 'interactive' | 'share_chat' | 'share_user';
  content: string;
  uuid?: string;
}

export interface ReplyMessageResponse {
  messageId: string;
  rootId?: string;
  parentId?: string;
  createTime: string;
  updateTime: string;
  chatId: string;
  msgType: string;
  content: string;
}

export interface UpdateMessageRequest {
  messageId: string;
  msgType: 'text' | 'post' | 'image' | 'interactive';
  content: string;
}

export interface UpdateMessageResponse {
  messageId: string;
  rootId?: string;
  parentId?: string;
  createTime: string;
  updateTime: string;
  chatId: string;
  msgType: string;
  content: string;
}

export interface DeleteMessageRequest {
  messageId: string;
}

export interface DeleteMessageResponse {
  messageId: string;
}
