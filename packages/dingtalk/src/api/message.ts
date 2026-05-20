import { apiClient } from './client';
import {
  SendMessageRequest,
  SendMessageResponse,
  GetMessageRequest,
  GetMessageResponse,
  RecallMessageRequest,
  RecallMessageResponse,
} from '../types/message';
import { ValidationError } from '../utils/error';

export class MessageApi {
  async sendMessage(request: SendMessageRequest): Promise<SendMessageResponse> {
    const { msgType, content, chatId, at } = request;

    let msgBody: Record<string, unknown>;

    if (msgType === 'text') {
      msgBody = { content };
    } else {
      try {
        msgBody = JSON.parse(content);
      } catch (error) {
        throw new ValidationError(
          `无效的 JSON 内容: ${error instanceof Error ? error.message : '未知错误'}`
        );
      }
    }

    const body: Record<string, unknown> = {
      msgparam: JSON.stringify(msgBody),
      msgtype: msgType,
    };

    if (at) {
      body.at = at;
    }

    return apiClient.post<SendMessageResponse>(
      `/v1.0/robot/groupMessages/send?chatId=${chatId}`,
      body
    );
  }

  async getMessage(request: GetMessageRequest): Promise<GetMessageResponse> {
    return apiClient.get<GetMessageResponse>(
      `/v1.0/robot/messages/${request.messageId}`
    );
  }

  async recallMessage(request: RecallMessageRequest): Promise<RecallMessageResponse> {
    return apiClient.post<RecallMessageResponse>(
      `/v1.0/robot/messages/${request.messageId}/recall`
    );
  }
}

export const messageApi = new MessageApi();
