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
import { configManager } from '../config';

export class MessageApi {
  async sendMessage(request: SendMessageRequest): Promise<SendMessageResponse> {
    const {
      toUser,
      toParty,
      toTag,
      agentId,
      msgType,
      content,
      safe,
      enableIdTrans,
      enableDuplicateCheck,
      duplicateCheckInterval,
    } = request;

    // 验证至少指定了一个接收者
    if (!toUser && !toParty && !toTag) {
      throw new ValidationError('必须指定至少一个接收者（toUser、toParty 或 toTag）');
    }

    const body: Record<string, unknown> = {
      msgtype: msgType,
    };

    // 设置接收者
    if (toUser) {
      body.touser = toUser;
    }
    if (toParty) {
      body.toparty = toParty;
    }
    if (toTag) {
      body.totag = toTag;
    }

    // 设置 agentId
    const config = configManager.getConfig();
    body.agentid = agentId || config.agentId || '';

    // 设置消息内容
    if (msgType === 'text') {
      body.text = { content };
    } else if (msgType === 'markdown') {
      body.markdown = { content };
    } else if (msgType === 'image' || msgType === 'voice' || msgType === 'file') {
      try {
        const mediaContent = JSON.parse(content);
        body[msgType] = mediaContent;
      } catch (error) {
        throw new ValidationError(
          `${msgType} 类型消息需要有效的 JSON 格式: ${error instanceof Error ? error.message : '未知错误'}`
        );
      }
    } else if (msgType === 'video') {
      try {
        const videoContent = JSON.parse(content);
        body.video = videoContent;
      } catch (error) {
        throw new ValidationError(
          `video 类型消息需要有效的 JSON 格式: ${error instanceof Error ? error.message : '未知错误'}`
        );
      }
    } else if (msgType === 'textcard') {
      try {
        const textcardContent = JSON.parse(content);
        body.textcard = textcardContent;
      } catch (error) {
        throw new ValidationError(
          `textcard 类型消息需要有效的 JSON 格式: ${error instanceof Error ? error.message : '未知错误'}`
        );
      }
    } else if (msgType === 'news') {
      try {
        const newsContent = JSON.parse(content);
        body.news = newsContent;
      } catch (error) {
        throw new ValidationError(
          `news 类型消息需要有效的 JSON 格式: ${error instanceof Error ? error.message : '未知错误'}`
        );
      }
    } else if (msgType === 'mpnews') {
      try {
        const mpnewsContent = JSON.parse(content);
        body.mpnews = mpnewsContent;
      } catch (error) {
        throw new ValidationError(
          `mpnews 类型消息需要有效的 JSON 格式: ${error instanceof Error ? error.message : '未知错误'}`
        );
      }
    }

    // 设置可选参数
    if (safe !== undefined) {
      body.safe = safe;
    }
    if (enableIdTrans !== undefined) {
      body.enable_id_trans = enableIdTrans;
    }
    if (enableDuplicateCheck !== undefined) {
      body.enable_duplicate_check = enableDuplicateCheck;
    }
    if (duplicateCheckInterval !== undefined) {
      body.duplicate_check_interval = duplicateCheckInterval;
    }

    const response = await apiClient.post<SendMessageResponse>('/message/send', body);

    return {
      ...response,
      success: true,
    };
  }

  async getMessage(request: GetMessageRequest): Promise<GetMessageResponse> {
    // 企业微信不直接提供获取单条消息的 API
    // 这里提供一个模拟响应
    return {
      msgId: request.messageId,
      msgType: 'text',
      content: '消息内容',
      createTime: Date.now(),
      fromUser: '',
      toUser: [],
      agentId: 0,
    };
  }

  async recallMessage(request: RecallMessageRequest): Promise<RecallMessageResponse> {
    // 企业微信不直接提供撤回消息的 API
    // 这里提供一个模拟响应
    return {
      success: false,
      msgId: request.messageId,
    };
  }
}

export const messageApi = new MessageApi();
