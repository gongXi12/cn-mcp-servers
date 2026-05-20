import { apiClient } from './client';
import {
  CreateCalendarRequest,
  CreateCalendarResponse,
  GetCalendarRequest,
  GetCalendarResponse,
  ListCalendarsRequest,
  ListCalendarsResponse,
  UpdateCalendarRequest,
  UpdateCalendarResponse,
  DeleteCalendarRequest,
  DeleteCalendarResponse,
  CreateEventRequest,
  CreateEventResponse,
  GetEventRequest,
  GetEventResponse,
  ListEventsRequest,
  ListEventsResponse,
  UpdateEventRequest,
  UpdateEventResponse,
  DeleteEventRequest,
  DeleteEventResponse,
} from '../types/calendar';

export class CalendarApi {
  async createCalendar(request: CreateCalendarRequest): Promise<CreateCalendarResponse> {
    return apiClient.post<CreateCalendarResponse>('/calendar/v4/calendars', request);
  }

  async getCalendar(request: GetCalendarRequest): Promise<GetCalendarResponse> {
    return apiClient.get<GetCalendarResponse>(`/calendar/v4/calendars/${request.calendarId}`);
  }

  async listCalendars(request: ListCalendarsRequest): Promise<ListCalendarsResponse> {
    return apiClient.get<ListCalendarsResponse>('/calendar/v4/calendars', { params: request });
  }

  async updateCalendar(request: UpdateCalendarRequest): Promise<UpdateCalendarResponse> {
    const { calendarId, ...data } = request;
    return apiClient.put<UpdateCalendarResponse>(`/calendar/v4/calendars/${calendarId}`, data);
  }

  async deleteCalendar(request: DeleteCalendarRequest): Promise<DeleteCalendarResponse> {
    return apiClient.delete<DeleteCalendarResponse>(`/calendar/v4/calendars/${request.calendarId}`);
  }

  async createEvent(request: CreateEventRequest): Promise<CreateEventResponse> {
    const { calendarId, ...data } = request;
    return apiClient.post<CreateEventResponse>(
      `/calendar/v4/calendars/${calendarId}/events`,
      data
    );
  }

  async getEvent(request: GetEventRequest): Promise<GetEventResponse> {
    return apiClient.get<GetEventResponse>(
      `/calendar/v4/calendars/${request.calendarId}/events/${request.eventId}`
    );
  }

  async listEvents(request: ListEventsRequest): Promise<ListEventsResponse> {
    const { calendarId, ...params } = request;
    return apiClient.get<ListEventsResponse>(
      `/calendar/v4/calendars/${calendarId}/events`,
      { params }
    );
  }

  async updateEvent(request: UpdateEventRequest): Promise<UpdateEventResponse> {
    const { calendarId, eventId, ...data } = request;
    return apiClient.put<UpdateEventResponse>(
      `/calendar/v4/calendars/${calendarId}/events/${eventId}`,
      data
    );
  }

  async deleteEvent(request: DeleteEventRequest): Promise<DeleteEventResponse> {
    return apiClient.delete<DeleteEventResponse>(
      `/calendar/v4/calendars/${request.calendarId}/events/${request.eventId}`
    );
  }
}

export const calendarApi = new CalendarApi();
