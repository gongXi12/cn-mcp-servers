import { MessageTools } from '../../src/tools/message';

// Mock the message API module
jest.mock('../../src/api/message', () => ({
  messageApi: {
    sendMessage: jest.fn(),
    getMessage: jest.fn(),
    recallMessage: jest.fn(),
  },
}));

// Mock the logger module
jest.mock('../../src/utils/logger', () => ({
  logger: {
    info: jest.fn(),
    debug: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  },
}));

import { messageApi } from '../../src/api/message';

describe('MessageTools', () => {
  let messageTools: MessageTools;

  beforeEach(() => {
    messageTools = new MessageTools();
    jest.clearAllMocks();
  });

  describe('getTools', () => {
    it('should return 3 message tools', () => {
      const tools = messageTools.getTools();
      expect(tools).toHaveLength(3);
    });

    it('should have correct tool names', () => {
      const tools = messageTools.getTools();
      const names = tools.map(t => t.name);
      expect(names).toEqual([
        'dingtalk_message_send',
        'dingtalk_message_get',
        'dingtalk_message_recall',
      ]);
    });

    it('send tool should have required fields', () => {
      const tools = messageTools.getTools();
      const sendTool = tools.find(t => t.name === 'dingtalk_message_send')!;
      expect(sendTool.inputSchema.required).toEqual(['chatId', 'msgType', 'content']);
      expect(sendTool.inputSchema.properties).toHaveProperty('chatId');
      expect(sendTool.inputSchema.properties).toHaveProperty('msgType');
      expect(sendTool.inputSchema.properties).toHaveProperty('content');
      expect(sendTool.inputSchema.properties).toHaveProperty('at');
    });

    it('get tool should have messageId as required', () => {
      const tools = messageTools.getTools();
      const getTool = tools.find(t => t.name === 'dingtalk_message_get')!;
      expect(getTool.inputSchema.required).toEqual(['messageId']);
    });

    it('recall tool should have messageId as required', () => {
      const tools = messageTools.getTools();
      const recallTool = tools.find(t => t.name === 'dingtalk_message_recall')!;
      expect(recallTool.inputSchema.required).toEqual(['messageId']);
    });
  });

  describe('handleToolCall', () => {
    it('should call sendMessage for dingtalk_message_send', async () => {
      const mockResponse = {
        msgId: 'msg123',
        createAt: 1700000000000,
        success: true,
      };
      (messageApi.sendMessage as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageTools.handleToolCall('dingtalk_message_send', {
        chatId: 'chat123',
        msgType: 'text',
        content: 'Hello world',
      });

      expect(messageApi.sendMessage).toHaveBeenCalledWith({
        chatId: 'chat123',
        msgType: 'text',
        content: 'Hello world',
      });
      expect(result).toEqual(mockResponse);
    });

    it('should call sendMessage with at config', async () => {
      const mockResponse = { msgId: 'msg456', createAt: 1700000000000, success: true };
      (messageApi.sendMessage as jest.Mock).mockResolvedValue(mockResponse);

      await messageTools.handleToolCall('dingtalk_message_send', {
        chatId: 'chat123',
        msgType: 'text',
        content: 'Hello @user',
        at: { atUserIds: ['user1'], isAtAll: false },
      });

      expect(messageApi.sendMessage).toHaveBeenCalledWith({
        chatId: 'chat123',
        msgType: 'text',
        content: 'Hello @user',
        at: { atUserIds: ['user1'], isAtAll: false },
      });
    });

    it('should call getMessage for dingtalk_message_get', async () => {
      const mockResponse = {
        msgId: 'msg123',
        msgType: 'text',
        content: 'Hello world',
        createAt: 1700000000000,
        sender: { dingtalkId: 'd123', staffCode: 's123', nick: 'TestUser' },
        chatId: 'chat123',
      };
      (messageApi.getMessage as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageTools.handleToolCall('dingtalk_message_get', {
        messageId: 'msg123',
      });

      expect(messageApi.getMessage).toHaveBeenCalledWith({ messageId: 'msg123' });
      expect(result).toEqual(mockResponse);
    });

    it('should call recallMessage for dingtalk_message_recall', async () => {
      const mockResponse = { success: true, msgId: 'msg123' };
      (messageApi.recallMessage as jest.Mock).mockResolvedValue(mockResponse);

      const result = await messageTools.handleToolCall('dingtalk_message_recall', {
        messageId: 'msg123',
      });

      expect(messageApi.recallMessage).toHaveBeenCalledWith({ messageId: 'msg123' });
      expect(result).toEqual(mockResponse);
    });

    it('should throw error for unknown tool', async () => {
      await expect(
        messageTools.handleToolCall('dingtalk_message_unknown', {})
      ).rejects.toThrow('未知的消息工具: dingtalk_message_unknown');
    });

    it('should throw error when chatId is missing', async () => {
      await expect(
        messageTools.handleToolCall('dingtalk_message_send', {
          msgType: 'text',
          content: 'Hello',
        })
      ).rejects.toThrow();
    });

    it('should throw error when msgType is invalid', async () => {
      await expect(
        messageTools.handleToolCall('dingtalk_message_send', {
          chatId: 'chat123',
          msgType: 'invalid',
          content: 'Hello',
        })
      ).rejects.toThrow();
    });

    it('should throw error when content is empty', async () => {
      await expect(
        messageTools.handleToolCall('dingtalk_message_send', {
          chatId: 'chat123',
          msgType: 'text',
          content: '',
        })
      ).rejects.toThrow();
    });

    it('should throw error when messageId is missing for get', async () => {
      await expect(
        messageTools.handleToolCall('dingtalk_message_get', {})
      ).rejects.toThrow();
    });
  });
});
