export type CalendarPermission = 'private' | 'show_only_free_busy' | 'public';
export type AttendeeType = 'user' | 'group' | 'resource';
export type AttendeeStatus = 'accepted' | 'declined' | 'tentative' | 'pending';

export interface CreateCalendarRequest {
  summary: string;
  description?: string;
  color?: number;
  permissions?: CalendarPermission;
}

export interface CreateCalendarResponse {
  calendarId: string;
  summary: string;
  description?: string;
  permissions: CalendarPermission;
}

export interface GetCalendarRequest {
  calendarId: string;
}

export interface GetCalendarResponse {
  calendarId: string;
  summary: string;
  description?: string;
  permissions: CalendarPermission;
}

export interface ListCalendarsRequest {
  pageToken?: string;
  pageSize?: number;
}

export interface ListCalendarsResponse {
  items: GetCalendarResponse[];
  pageToken?: string;
  hasMore: boolean;
}

export interface UpdateCalendarRequest {
  calendarId: string;
  summary?: string;
  description?: string;
  color?: number;
  permissions?: CalendarPermission;
}

export interface UpdateCalendarResponse {
  calendarId: string;
  summary: string;
  description?: string;
  permissions: CalendarPermission;
}

export interface DeleteCalendarRequest {
  calendarId: string;
}

export interface DeleteCalendarResponse {
  calendarId: string;
}

export interface CreateEventRequest {
  calendarId: string;
  summary: string;
  description?: string;
  startTime: {
    timestamp: string;
    timezone?: string;
  };
  endTime: {
    timestamp: string;
    timezone?: string;
  };
  attendees?: Array<{
    type: 'user' | 'group' | 'resource';
    id: string;
  }>;
  location?: {
    name: string;
    address?: string;
  };
  reminders?: Array<{
    minutes: number;
  }>;
}

export interface CreateEventResponse {
  eventId: string;
  summary: string;
  description?: string;
  startTime: {
    timestamp: string;
    timezone?: string;
  };
  endTime: {
    timestamp: string;
    timezone?: string;
  };
  attendees?: Array<{
    type: AttendeeType;
    id: string;
    status: AttendeeStatus;
  }>;
  location?: {
    name: string;
    address?: string;
  };
}

export interface GetEventRequest {
  calendarId: string;
  eventId: string;
}

export interface GetEventResponse {
  eventId: string;
  summary: string;
  description?: string;
  startTime: {
    timestamp: string;
    timezone?: string;
  };
  endTime: {
    timestamp: string;
    timezone?: string;
  };
  attendees?: Array<{
    type: AttendeeType;
    id: string;
    status: AttendeeStatus;
  }>;
  location?: {
    name: string;
    address?: string;
  };
}

export interface ListEventsRequest {
  calendarId: string;
  startTime?: string;
  endTime?: string;
  pageToken?: string;
  pageSize?: number;
}

export interface ListEventsResponse {
  items: GetEventResponse[];
  pageToken?: string;
  hasMore: boolean;
}

export interface UpdateEventRequest {
  calendarId: string;
  eventId: string;
  summary?: string;
  description?: string;
  startTime?: {
    timestamp: string;
    timezone?: string;
  };
  endTime?: {
    timestamp: string;
    timezone?: string;
  };
  attendees?: Array<{
    type: 'user' | 'group' | 'resource';
    id: string;
  }>;
  location?: {
    name: string;
    address?: string;
  };
  reminders?: Array<{
    minutes: number;
  }>;
}

export interface UpdateEventResponse {
  eventId: string;
  summary: string;
  description?: string;
  startTime: {
    timestamp: string;
    timezone?: string;
  };
  endTime: {
    timestamp: string;
    timezone?: string;
  };
  attendees?: Array<{
    type: AttendeeType;
    id: string;
    status: AttendeeStatus;
  }>;
  location?: {
    name: string;
    address?: string;
  };
}

export interface DeleteEventRequest {
  calendarId: string;
  eventId: string;
}

export interface DeleteEventResponse {
  eventId: string;
}
