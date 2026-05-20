import { MessageTools } from '../../src/tools/message';
import { messageApi } from '../../src/api/message';

// 模拟 api client 以避免配置初始化问题
jest.mock('../../src/api/client', () => ({
  apiClient: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe('MessageTools', () => {
  let messageTools: MessageTools;

  beforeEach(() => {
    messageTools = new MessageTools();
    jest.restoreAllMocks();
  });

  describe('getTools', () => {
    it('应该返回所有消息工具', () => {
      const tools = messageTools.getTools();
      expect(tools).toHaveLength(6);
      expect(tools.map(t => t.name)).toEqual([
        'feishu_message_send',
        'feishu_message_get',
        'feishu_message_list',
        'feishu_message_reply',
        'feishu_message_update',
        'feishu_message_delete',
      ]);
    });
  });

  describe('handleToolCall', () => {
    it('应该调用 sendMessage', async () => {
      const mockResponse = { messageId: 'msg_123' };
      jest.spyOn(messageApi, 'sendMessage').mockResolvedValue(mockResponse as any);

      const result = await messageTools.handleToolCall('feishu_message_send', {
        receiveIdType: 'open_id',
        receiveId: 'ou_123',
        msgType: 'text',
        content: 'Hello',
      });

      expect(messageApi.sendMessage).toHaveBeenCalledWith({
        receiveIdType: 'open_id',
        receiveId: 'ou_123',
        msgType: 'text',
        content: 'Hello',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该拒绝无效的 sendMessage 参数', async () => {
      await expect(
        messageTools.handleToolCall('feishu_message_send', {
          receiveIdType: 'invalid',
          receiveId: '',
          msgType: 'text',
          content: 'Hello',
        })
      ).rejects.toThrow();
    });

    it('应该调用 getMessage', async () => {
      const mockResponse = { messageId: 'msg_123', content: 'Hello' };
      jest.spyOn(messageApi, 'getMessage').mockResolvedValue(mockResponse as any);

      const result = await messageTools.handleToolCall('feishu_message_get', {
        messageId: 'msg_123',
      });

      expect(messageApi.getMessage).toHaveBeenCalledWith({ messageId: 'msg_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该拒绝无效的 getMessage 参数', async () => {
      await expect(
        messageTools.handleToolCall('feishu_message_get', {
          messageId: '',
        })
      ).rejects.toThrow();
    });

    it('应该调用 listMessages', async () => {
      const mockResponse = { items: [], hasMore: false };
      jest.spyOn(messageApi, 'listMessages').mockResolvedValue(mockResponse as any);

      const result = await messageTools.handleToolCall('feishu_message_list', {
        containerId: 'oc_123',
      });

      expect(messageApi.listMessages).toHaveBeenCalledWith({
        containerIdType: 'chat',
        containerId: 'oc_123',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 replyMessage', async () => {
      const mockResponse = { messageId: 'msg_456' };
      jest.spyOn(messageApi, 'replyMessage').mockResolvedValue(mockResponse as any);

      const result = await messageTools.handleToolCall('feishu_message_reply', {
        messageId: 'msg_123',
        msgType: 'text',
        content: 'Reply',
      });

      expect(messageApi.replyMessage).toHaveBeenCalledWith({
        messageId: 'msg_123',
        msgType: 'text',
        content: 'Reply',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 updateMessage', async () => {
      const mockResponse = { messageId: 'msg_123' };
      jest.spyOn(messageApi, 'updateMessage').mockResolvedValue(mockResponse as any);

      const result = await messageTools.handleToolCall('feishu_message_update', {
        messageId: 'msg_123',
        msgType: 'text',
        content: 'Updated',
      });

      expect(messageApi.updateMessage).toHaveBeenCalledWith({
        messageId: 'msg_123',
        msgType: 'text',
        content: 'Updated',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 deleteMessage', async () => {
      const mockResponse = { messageId: 'msg_123' };
      jest.spyOn(messageApi, 'deleteMessage').mockResolvedValue(mockResponse as any);

      const result = await messageTools.handleToolCall('feishu_message_delete', {
        messageId: 'msg_123',
      });

      expect(messageApi.deleteMessage).toHaveBeenCalledWith({ messageId: 'msg_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该处理 API 调用失败', async () => {
      const mockError = new Error('API 调用失败');
      jest.spyOn(messageApi, 'sendMessage').mockRejectedValue(mockError);

      await expect(
        messageTools.handleToolCall('feishu_message_send', {
          receiveIdType: 'open_id',
          receiveId: 'ou_123',
          msgType: 'text',
          content: 'Hello',
        })
      ).rejects.toThrow('API 调用失败');
    });

    it('应该抛出未知工具错误', async () => {
      await expect(
        messageTools.handleToolCall('unknown_tool', {})
      ).rejects.toThrow('未知的消息工具: unknown_tool');
    });
  });
});
