import { apiClient } from './client';
import {
  SendMessageRequest,
  SendMessageResponse,
  GetMessageRequest,
  GetMessageResponse,
  ListMessagesRequest,
  ListMessagesResponse,
  ReplyMessageRequest,
  ReplyMessageResponse,
  UpdateMessageRequest,
  UpdateMessageResponse,
  DeleteMessageRequest,
  DeleteMessageResponse,
} from '../types/message';

export class MessageApi {
  async sendMessage(request: SendMessageRequest): Promise<SendMessageResponse> {
    const { receiveIdType, receiveId, ...data } = request;
    return apiClient.post<SendMessageResponse>(
      `/im/v1/messages?receive_id_type=${receiveIdType}`,
      { ...data, receive_id: receiveId }
    );
  }

  async getMessage(request: GetMessageRequest): Promise<GetMessageResponse> {
    return apiClient.get<GetMessageResponse>(`/im/v1/messages/${request.messageId}`);
  }

  async listMessages(request: ListMessagesRequest): Promise<ListMessagesResponse> {
    const { containerIdType, containerId, ...params } = request;
    return apiClient.get<ListMessagesResponse>(
      `/im/v1/messages?container_id_type=${containerIdType}&container_id=${containerId}`,
      { params }
    );
  }

  async replyMessage(request: ReplyMessageRequest): Promise<ReplyMessageResponse> {
    const { messageId, ...data } = request;
    return apiClient.post<ReplyMessageResponse>(
      `/im/v1/messages/${messageId}/reply`,
      data
    );
  }

  async updateMessage(request: UpdateMessageRequest): Promise<UpdateMessageResponse> {
    const { messageId, ...data } = request;
    return apiClient.put<UpdateMessageResponse>(
      `/im/v1/messages/${messageId}`,
      data
    );
  }

  async deleteMessage(request: DeleteMessageRequest): Promise<DeleteMessageResponse> {
    return apiClient.delete<DeleteMessageResponse>(`/im/v1/messages/${request.messageId}`);
  }
}

export const messageApi = new MessageApi();
