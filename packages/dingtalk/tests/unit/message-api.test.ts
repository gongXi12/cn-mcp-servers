import { ValidationError } from '../../src/utils/error';

// Mock config module to prevent ConfigManager from loading env vars at import time
jest.mock('../../src/config', () => ({
  configManager: {
    getConfig: jest.fn(() => ({
      apiBaseUrl: 'https://api.dingtalk.com',
      apiTimeout: 30000,
      appKey: 'test_key',
      appSecret: 'test_secret',
      logLevel: 'info',
    })),
  },
}));

// Mock the api client module
jest.mock('../../src/api/client');

import { MessageApi } from '../../src/api/message';
import { apiClient } from '../../src/api/client';

describe('MessageApi', () => {
  let messageApi: MessageApi;

  beforeEach(() => {
    messageApi = new MessageApi();
    jest.clearAllMocks();
  });

  describe('sendMessage', () => {
    it('应该正确处理 text 类型消息', async () => {
      const mockResponse = { messageId: 'msg_123' };
      (apiClient.post as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageApi.sendMessage({
        chatId: 'chat_123',
        msgType: 'text',
        content: 'Hello',
      });

      expect(apiClient.post).toHaveBeenCalledWith(
        '/v1.0/robot/groupMessages/send?chatId=chat_123',
        {
          msgparam: JSON.stringify({ content: 'Hello' }),
          msgtype: 'text',
        }
      );
      expect(result).toEqual(mockResponse);
    });

    it('应该正确处理 markdown 类型消息', async () => {
      const mockResponse = { messageId: 'msg_123' };
      (apiClient.post as jest.Mock).mockResolvedValue(mockResponse);

      const markdownContent = JSON.stringify({
        title: 'Test',
        text: '# Hello',
      });

      const result = await messageApi.sendMessage({
        chatId: 'chat_123',
        msgType: 'markdown',
        content: markdownContent,
      });

      expect(apiClient.post).toHaveBeenCalledWith(
        '/v1.0/robot/groupMessages/send?chatId=chat_123',
        {
          msgparam: markdownContent,
          msgtype: 'markdown',
        }
      );
      expect(result).toEqual(mockResponse);
    });

    it('应该拒绝无效的 JSON 内容', async () => {
      await expect(
        messageApi.sendMessage({
          chatId: 'chat_123',
          msgType: 'markdown',
          content: 'invalid json',
        })
      ).rejects.toThrow(ValidationError);
    });

    it('应该包含 at 参数', async () => {
      const mockResponse = { messageId: 'msg_123' };
      (apiClient.post as jest.Mock).mockResolvedValue(mockResponse);

      await messageApi.sendMessage({
        chatId: 'chat_123',
        msgType: 'text',
        content: 'Hello',
        at: {
          atUserIds: ['user_123'],
          isAtAll: false,
        },
      });

      expect(apiClient.post).toHaveBeenCalledWith(
        '/v1.0/robot/groupMessages/send?chatId=chat_123',
        {
          msgparam: JSON.stringify({ content: 'Hello' }),
          msgtype: 'text',
          at: {
            atUserIds: ['user_123'],
            isAtAll: false,
          },
        }
      );
    });
  });

  describe('getMessage', () => {
    it('应该获取消息详情', async () => {
      const mockResponse = { messageId: 'msg_123', content: 'Hello' };
      (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageApi.getMessage({ messageId: 'msg_123' });

      expect(apiClient.get).toHaveBeenCalledWith('/v1.0/robot/messages/msg_123');
      expect(result).toEqual(mockResponse);
    });
  });

  describe('recallMessage', () => {
    it('应该撤回消息', async () => {
      const mockResponse = { success: true };
      (apiClient.post as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageApi.recallMessage({ messageId: 'msg_123' });

      expect(apiClient.post).toHaveBeenCalledWith('/v1.0/robot/messages/msg_123/recall');
      expect(result).toEqual(mockResponse);
    });
  });
});
