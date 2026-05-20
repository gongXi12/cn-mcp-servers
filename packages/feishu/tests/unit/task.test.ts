import { TaskTools } from '../../src/tools/task';
import { taskApi } from '../../src/api/task';

// 模拟 api client 以避免配置初始化问题
jest.mock('../../src/api/client', () => ({
  apiClient: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe('TaskTools', () => {
  let taskTools: TaskTools;

  beforeEach(() => {
    taskTools = new TaskTools();
    jest.restoreAllMocks();
  });

  describe('getTools', () => {
    it('应该返回所有任务工具', () => {
      const tools = taskTools.getTools();
      expect(tools).toHaveLength(6);
      expect(tools.map(t => t.name)).toEqual([
        'feishu_task_create',
        'feishu_task_get',
        'feishu_task_list',
        'feishu_task_update',
        'feishu_task_delete',
        'feishu_task_complete',
      ]);
    });
  });

  describe('handleToolCall', () => {
    it('应该调用 createTask', async () => {
      const mockResponse = { task: { guid: 'task_123', summary: 'Test Task' } };
      jest.spyOn(taskApi, 'createTask').mockResolvedValue(mockResponse as any);

      const result = await taskTools.handleToolCall('feishu_task_create', {
        summary: 'Test Task',
      });

      expect(taskApi.createTask).toHaveBeenCalledWith({ summary: 'Test Task' });
      expect(result).toEqual(mockResponse);
    });

    it('应该拒绝无效的 createTask 参数', async () => {
      await expect(
        taskTools.handleToolCall('feishu_task_create', {
          summary: '',
        })
      ).rejects.toThrow();
    });

    it('应该调用 getTask', async () => {
      const mockResponse = { task: { guid: 'task_123', summary: 'Test Task' } };
      jest.spyOn(taskApi, 'getTask').mockResolvedValue(mockResponse as any);

      const result = await taskTools.handleToolCall('feishu_task_get', {
        taskId: 'task_123',
      });

      expect(taskApi.getTask).toHaveBeenCalledWith({ taskId: 'task_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 listTasks', async () => {
      const mockResponse = { items: [], hasMore: false };
      jest.spyOn(taskApi, 'listTasks').mockResolvedValue(mockResponse as any);

      const result = await taskTools.handleToolCall('feishu_task_list', {});

      expect(taskApi.listTasks).toHaveBeenCalledWith({});
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 updateTask', async () => {
      const mockResponse = { task: { guid: 'task_123', summary: 'Updated' } };
      jest.spyOn(taskApi, 'updateTask').mockResolvedValue(mockResponse as any);

      const result = await taskTools.handleToolCall('feishu_task_update', {
        taskId: 'task_123',
        summary: 'Updated Task',
      });

      expect(taskApi.updateTask).toHaveBeenCalledWith({
        taskId: 'task_123',
        summary: 'Updated Task',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 deleteTask', async () => {
      const mockResponse = { taskId: 'task_123' };
      jest.spyOn(taskApi, 'deleteTask').mockResolvedValue(mockResponse as any);

      const result = await taskTools.handleToolCall('feishu_task_delete', {
        taskId: 'task_123',
      });

      expect(taskApi.deleteTask).toHaveBeenCalledWith({ taskId: 'task_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 completeTask', async () => {
      const mockResponse = { taskId: 'task_123', completedAt: '1234567890' };
      jest.spyOn(taskApi, 'completeTask').mockResolvedValue(mockResponse as any);

      const result = await taskTools.handleToolCall('feishu_task_complete', {
        taskId: 'task_123',
      });

      expect(taskApi.completeTask).toHaveBeenCalledWith({ taskId: 'task_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该处理 API 调用失败', async () => {
      const mockError = new Error('API 调用失败');
      jest.spyOn(taskApi, 'createTask').mockRejectedValue(mockError);

      await expect(
        taskTools.handleToolCall('feishu_task_create', {
          summary: 'Test Task',
        })
      ).rejects.toThrow('API 调用失败');
    });

    it('应该拒绝无效的 getTask 参数', async () => {
      await expect(
        taskTools.handleToolCall('feishu_task_get', {
          taskId: '',
        })
      ).rejects.toThrow();
    });

    it('应该拒绝无效的 updateTask 参数', async () => {
      await expect(
        taskTools.handleToolCall('feishu_task_update', {
          taskId: '',
          summary: 'Updated Task',
        })
      ).rejects.toThrow();
    });

    it('应该拒绝无效的 deleteTask 参数', async () => {
      await expect(
        taskTools.handleToolCall('feishu_task_delete', {
          taskId: '',
        })
      ).rejects.toThrow();
    });

    it('应该拒绝无效的 completeTask 参数', async () => {
      await expect(
        taskTools.handleToolCall('feishu_task_complete', {
          taskId: '',
        })
      ).rejects.toThrow();
    });

    it('应该抛出未知工具错误', async () => {
      await expect(
        taskTools.handleToolCall('unknown_tool', {})
      ).rejects.toThrow('未知的任务工具: unknown_tool');
    });
  });
});
