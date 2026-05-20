import { DocumentTools } from '../../src/tools/document';
import { documentApi } from '../../src/api/document';

// 模拟 api client 以避免配置初始化问题
jest.mock('../../src/api/client', () => ({
  apiClient: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe('DocumentTools', () => {
  let documentTools: DocumentTools;

  beforeEach(() => {
    documentTools = new DocumentTools();
    jest.restoreAllMocks();
  });

  describe('getTools', () => {
    it('应该返回所有文档工具', () => {
      const tools = documentTools.getTools();
      expect(tools).toHaveLength(7);
      expect(tools.map(t => t.name)).toEqual([
        'feishu_document_create',
        'feishu_document_get',
        'feishu_document_list',
        'feishu_document_update',
        'feishu_document_delete',
        'feishu_document_content_get',
        'feishu_document_content_update',
      ]);
    });
  });

  describe('handleToolCall', () => {
    it('应该调用 createDocument', async () => {
      const mockResponse = { document: { documentId: 'doc_123', title: 'Test', revisionId: 1 } };
      jest.spyOn(documentApi, 'createDocument').mockResolvedValue(mockResponse as any);

      const result = await documentTools.handleToolCall('feishu_document_create', {
        title: 'Test Document',
      });

      expect(documentApi.createDocument).toHaveBeenCalledWith({ title: 'Test Document' });
      expect(result).toEqual(mockResponse);
    });

    it('应该拒绝无效的 createDocument 参数', async () => {
      await expect(
        documentTools.handleToolCall('feishu_document_create', {
          title: '',
        })
      ).rejects.toThrow();
    });

    it('应该调用 getDocument', async () => {
      const mockResponse = { document: { documentId: 'doc_123', title: 'Test', revisionId: 1 } };
      jest.spyOn(documentApi, 'getDocument').mockResolvedValue(mockResponse as any);

      const result = await documentTools.handleToolCall('feishu_document_get', {
        documentId: 'doc_123',
      });

      expect(documentApi.getDocument).toHaveBeenCalledWith({ documentId: 'doc_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 listDocuments', async () => {
      const mockResponse = { items: [], hasMore: false };
      jest.spyOn(documentApi, 'listDocuments').mockResolvedValue(mockResponse as any);

      const result = await documentTools.handleToolCall('feishu_document_list', {});

      expect(documentApi.listDocuments).toHaveBeenCalledWith({});
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 listDocuments 并传递分页参数', async () => {
      const mockResponse = { items: [], hasMore: true, pageToken: 'next_page' };
      jest.spyOn(documentApi, 'listDocuments').mockResolvedValue(mockResponse as any);

      const result = await documentTools.handleToolCall('feishu_document_list', {
        folderToken: 'folder_123',
        pageToken: 'page_token',
        pageSize: 10,
      });

      expect(documentApi.listDocuments).toHaveBeenCalledWith({
        folderToken: 'folder_123',
        pageToken: 'page_token',
        pageSize: 10,
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 updateDocument', async () => {
      const mockResponse = { document: { documentId: 'doc_123', title: 'Updated', revisionId: 2 } };
      jest.spyOn(documentApi, 'updateDocument').mockResolvedValue(mockResponse as any);

      const result = await documentTools.handleToolCall('feishu_document_update', {
        documentId: 'doc_123',
        title: 'Updated Title',
      });

      expect(documentApi.updateDocument).toHaveBeenCalledWith({
        documentId: 'doc_123',
        title: 'Updated Title',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 deleteDocument', async () => {
      const mockResponse = { documentId: 'doc_123' };
      jest.spyOn(documentApi, 'deleteDocument').mockResolvedValue(mockResponse as any);

      const result = await documentTools.handleToolCall('feishu_document_delete', {
        documentId: 'doc_123',
      });

      expect(documentApi.deleteDocument).toHaveBeenCalledWith({ documentId: 'doc_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 getDocumentContent', async () => {
      const mockResponse = { content: 'Document content' };
      jest.spyOn(documentApi, 'getDocumentContent').mockResolvedValue(mockResponse as any);

      const result = await documentTools.handleToolCall('feishu_document_content_get', {
        documentId: 'doc_123',
      });

      expect(documentApi.getDocumentContent).toHaveBeenCalledWith({ documentId: 'doc_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 updateDocumentContent', async () => {
      const mockResponse = { documentId: 'doc_123', revisionId: 1 };
      jest.spyOn(documentApi, 'updateDocumentContent').mockResolvedValue(mockResponse as any);

      const result = await documentTools.handleToolCall('feishu_document_content_update', {
        documentId: 'doc_123',
        content: 'New content',
      });

      expect(documentApi.updateDocumentContent).toHaveBeenCalledWith({
        documentId: 'doc_123',
        content: 'New content',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该处理 API 调用失败', async () => {
      const mockError = new Error('API 调用失败');
      jest.spyOn(documentApi, 'createDocument').mockRejectedValue(mockError);

      await expect(
        documentTools.handleToolCall('feishu_document_create', {
          title: 'Test Document',
        })
      ).rejects.toThrow('API 调用失败');
    });

    it('应该抛出未知工具错误', async () => {
      await expect(
        documentTools.handleToolCall('unknown_tool', {})
      ).rejects.toThrow('未知的文档工具: unknown_tool');
    });
  });
});
