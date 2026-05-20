import { CalendarTools } from '../../src/tools/calendar';
import { calendarApi } from '../../src/api/calendar';

// 模拟 api client 以避免配置初始化问题
jest.mock('../../src/api/client', () => ({
  apiClient: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe('CalendarTools', () => {
  let calendarTools: CalendarTools;

  beforeEach(() => {
    calendarTools = new CalendarTools();
    jest.restoreAllMocks();
  });

  describe('getTools', () => {
    it('应该返回所有日程工具', () => {
      const tools = calendarTools.getTools();
      expect(tools).toHaveLength(10);
      expect(tools.map(t => t.name)).toEqual([
        'feishu_calendar_create',
        'feishu_calendar_get',
        'feishu_calendar_list',
        'feishu_calendar_update',
        'feishu_calendar_delete',
        'feishu_calendar_event_create',
        'feishu_calendar_event_get',
        'feishu_calendar_event_list',
        'feishu_calendar_event_update',
        'feishu_calendar_event_delete',
      ]);
    });
  });

  describe('handleToolCall', () => {
    it('应该调用 createCalendar', async () => {
      const mockResponse = { calendarId: 'cal_123', summary: 'Test Calendar' };
      jest.spyOn(calendarApi, 'createCalendar').mockResolvedValue(mockResponse as any);

      const result = await calendarTools.handleToolCall('feishu_calendar_create', {
        summary: 'Test Calendar',
      });

      expect(calendarApi.createCalendar).toHaveBeenCalledWith({ summary: 'Test Calendar' });
      expect(result).toEqual(mockResponse);
    });

    it('应该拒绝无效的 createCalendar 参数', async () => {
      await expect(
        calendarTools.handleToolCall('feishu_calendar_create', {
          summary: '',
        })
      ).rejects.toThrow();
    });

    it('应该调用 getCalendar', async () => {
      const mockResponse = { calendarId: 'cal_123', summary: 'Test Calendar' };
      jest.spyOn(calendarApi, 'getCalendar').mockResolvedValue(mockResponse as any);

      const result = await calendarTools.handleToolCall('feishu_calendar_get', {
        calendarId: 'cal_123',
      });

      expect(calendarApi.getCalendar).toHaveBeenCalledWith({ calendarId: 'cal_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 listCalendars', async () => {
      const mockResponse = { items: [], hasMore: false };
      jest.spyOn(calendarApi, 'listCalendars').mockResolvedValue(mockResponse as any);

      const result = await calendarTools.handleToolCall('feishu_calendar_list', {});

      expect(calendarApi.listCalendars).toHaveBeenCalledWith({});
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 updateCalendar', async () => {
      const mockResponse = { calendarId: 'cal_123', summary: 'Updated' };
      jest.spyOn(calendarApi, 'updateCalendar').mockResolvedValue(mockResponse as any);

      const result = await calendarTools.handleToolCall('feishu_calendar_update', {
        calendarId: 'cal_123',
        summary: 'Updated Calendar',
      });

      expect(calendarApi.updateCalendar).toHaveBeenCalledWith({
        calendarId: 'cal_123',
        summary: 'Updated Calendar',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 deleteCalendar', async () => {
      const mockResponse = { calendarId: 'cal_123' };
      jest.spyOn(calendarApi, 'deleteCalendar').mockResolvedValue(mockResponse as any);

      const result = await calendarTools.handleToolCall('feishu_calendar_delete', {
        calendarId: 'cal_123',
      });

      expect(calendarApi.deleteCalendar).toHaveBeenCalledWith({ calendarId: 'cal_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 createEvent', async () => {
      const mockResponse = { eventId: 'evt_123', summary: 'Test Event' };
      jest.spyOn(calendarApi, 'createEvent').mockResolvedValue(mockResponse as any);

      const result = await calendarTools.handleToolCall('feishu_calendar_event_create', {
        calendarId: 'cal_123',
        summary: 'Test Event',
        startTime: { timestamp: '1234567890' },
        endTime: { timestamp: '1234567890' },
      });

      expect(calendarApi.createEvent).toHaveBeenCalledWith({
        calendarId: 'cal_123',
        summary: 'Test Event',
        startTime: { timestamp: '1234567890' },
        endTime: { timestamp: '1234567890' },
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 getEvent', async () => {
      const mockResponse = { eventId: 'evt_123', summary: 'Test Event' };
      jest.spyOn(calendarApi, 'getEvent').mockResolvedValue(mockResponse as any);

      const result = await calendarTools.handleToolCall('feishu_calendar_event_get', {
        calendarId: 'cal_123',
        eventId: 'evt_123',
      });

      expect(calendarApi.getEvent).toHaveBeenCalledWith({
        calendarId: 'cal_123',
        eventId: 'evt_123',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 listEvents', async () => {
      const mockResponse = { items: [], hasMore: false };
      jest.spyOn(calendarApi, 'listEvents').mockResolvedValue(mockResponse as any);

      const result = await calendarTools.handleToolCall('feishu_calendar_event_list', {
        calendarId: 'cal_123',
      });

      expect(calendarApi.listEvents).toHaveBeenCalledWith({ calendarId: 'cal_123' });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 updateEvent', async () => {
      const mockResponse = { eventId: 'evt_123', summary: 'Updated' };
      jest.spyOn(calendarApi, 'updateEvent').mockResolvedValue(mockResponse as any);

      const result = await calendarTools.handleToolCall('feishu_calendar_event_update', {
        calendarId: 'cal_123',
        eventId: 'evt_123',
        summary: 'Updated Event',
      });

      expect(calendarApi.updateEvent).toHaveBeenCalledWith({
        calendarId: 'cal_123',
        eventId: 'evt_123',
        summary: 'Updated Event',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该调用 deleteEvent', async () => {
      const mockResponse = { eventId: 'evt_123' };
      jest.spyOn(calendarApi, 'deleteEvent').mockResolvedValue(mockResponse as any);

      const result = await calendarTools.handleToolCall('feishu_calendar_event_delete', {
        calendarId: 'cal_123',
        eventId: 'evt_123',
      });

      expect(calendarApi.deleteEvent).toHaveBeenCalledWith({
        calendarId: 'cal_123',
        eventId: 'evt_123',
      });
      expect(result).toEqual(mockResponse);
    });

    it('应该处理 API 调用失败', async () => {
      const mockError = new Error('API 调用失败');
      jest.spyOn(calendarApi, 'createCalendar').mockRejectedValue(mockError);

      await expect(
        calendarTools.handleToolCall('feishu_calendar_create', {
          summary: 'Test Calendar',
        })
      ).rejects.toThrow('API 调用失败');
    });

    it('应该抛出未知工具错误', async () => {
      await expect(
        calendarTools.handleToolCall('unknown_tool', {})
      ).rejects.toThrow('未知的日程工具: unknown_tool');
    });

    it('应该拒绝无效的 color 值', async () => {
      await expect(
        calendarTools.handleToolCall('feishu_calendar_create', {
          summary: 'Test Calendar',
          color: 50,
        })
      ).rejects.toThrow();
    });

    it('应该拒绝无效的 permissions 值', async () => {
      await expect(
        calendarTools.handleToolCall('feishu_calendar_create', {
          summary: 'Test Calendar',
          permissions: 'invalid',
        })
      ).rejects.toThrow();
    });

    it('应该拒绝缺少 startTime 的事件创建', async () => {
      await expect(
        calendarTools.handleToolCall('feishu_calendar_event_create', {
          calendarId: 'cal_123',
          summary: 'Test Event',
          endTime: { timestamp: '1234567890' },
        })
      ).rejects.toThrow();
    });

    it('应该拒绝缺少 endTime 的事件创建', async () => {
      await expect(
        calendarTools.handleToolCall('feishu_calendar_event_create', {
          calendarId: 'cal_123',
          summary: 'Test Event',
          startTime: { timestamp: '1234567890' },
        })
      ).rejects.toThrow();
    });
  });
});
