import { ValidationError } from '../../src/utils/error';

// Mock config module to prevent ConfigManager from loading env vars at import time
jest.mock('../../src/config', () => ({
  configManager: {
    getConfig: jest.fn(() => ({
      apiBaseUrl: 'https://qyapi.weixin.qq.com/cgi-bin',
      apiTimeout: 30000,
      corpId: 'test_corp_id',
      corpSecret: 'test_corp_secret',
      agentId: 'test_agent_id',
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
      const mockResponse = { msgId: 'msg_123', success: true };
      (apiClient.post as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageApi.sendMessage({
        toUser: 'user123',
        msgType: 'text',
        content: 'Hello',
      });

      expect(apiClient.post).toHaveBeenCalledWith('/message/send', {
        msgtype: 'text',
        touser: 'user123',
        agentid: 'test_agent_id',
        text: { content: 'Hello' },
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该正确处理 markdown 类型消息', async () => {
      const mockResponse = { msgId: 'msg_123', success: true };
      (apiClient.post as jest.Mock).mockResolvedValue(mockResponse);

      await messageApi.sendMessage({
        toUser: 'user123',
        msgType: 'markdown',
        content: '# Hello',
      });

      expect(apiClient.post).toHaveBeenCalledWith('/message/send', {
        msgtype: 'markdown',
        touser: 'user123',
        agentid: 'test_agent_id',
        markdown: { content: '# Hello' },
      });
    });

    it('应该正确处理 image 类型消息', async () => {
      const mockResponse = { msgId: 'msg_123', success: true };
      (apiClient.post as jest.Mock).mockResolvedValue(mockResponse);

      const imageContent = JSON.stringify({
        media_id: 'MEDIA_ID',
      });

      await messageApi.sendMessage({
        toUser: 'user123',
        msgType: 'image',
        content: imageContent,
      });

      expect(apiClient.post).toHaveBeenCalledWith('/message/send', {
        msgtype: 'image',
        touser: 'user123',
        agentid: 'test_agent_id',
        image: { media_id: 'MEDIA_ID' },
      });
    });

    it('应该拒绝无效的 JSON 内容', async () => {
      await expect(
        messageApi.sendMessage({
          toUser: 'user123',
          msgType: 'image',
          content: 'invalid json',
        })
      ).rejects.toThrow(ValidationError);
    });

    it('应该拒绝没有接收者的消息', async () => {
      await expect(
        messageApi.sendMessage({
          msgType: 'text',
          content: 'Hello',
        })
      ).rejects.toThrow(ValidationError);
    });

    it('应该支持 toParty 参数', async () => {
      const mockResponse = { msgId: 'msg_123', success: true };
      (apiClient.post as jest.Mock).mockResolvedValue(mockResponse);

      await messageApi.sendMessage({
        toParty: 'party123',
        msgType: 'text',
        content: 'Hello',
      });

      expect(apiClient.post).toHaveBeenCalledWith('/message/send', {
        msgtype: 'text',
        toparty: 'party123',
        agentid: 'test_agent_id',
        text: { content: 'Hello' },
      });
    });

    it('应该支持 safe 参数', async () => {
      const mockResponse = { msgId: 'msg_123', success: true };
      (apiClient.post as jest.Mock).mockResolvedValue(mockResponse);

      await messageApi.sendMessage({
        toUser: 'user123',
        msgType: 'text',
        content: 'Hello',
        safe: 1,
      });

      expect(apiClient.post).toHaveBeenCalledWith('/message/send', {
        msgtype: 'text',
        touser: 'user123',
        agentid: 'test_agent_id',
        text: { content: 'Hello' },
        safe: 1,
      });
    });
  });

  describe('getMessage', () => {
    it('应该获取消息详情', async () => {
      const result = await messageApi.getMessage({ messageId: 'msg_123' });

      expect(result).toHaveProperty('msgId', 'msg_123');
      expect(result).toHaveProperty('msgType');
      expect(result).toHaveProperty('content');
    });
  });

  describe('recallMessage', () => {
    it('应该撤回消息', async () => {
      const result = await messageApi.recallMessage({ messageId: 'msg_123' });

      expect(result).toHaveProperty('msgId', 'msg_123');
      expect(result).toHaveProperty('success');
    });
  });
});
