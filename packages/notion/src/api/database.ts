import { apiClient } from './client';
import {
  NotionDatabase,
  CreateDatabaseRequest,
  PaginationParams,
} from '../types';

export interface QueryDatabaseRequest {
  database_id: string;
  filter?: Record<string, unknown>;
  sorts?: Array<{
    property?: string;
    direction: 'ascending' | 'descending';
  }>;
  start_cursor?: string;
  page_size?: number;
}

export class DatabaseApi {
  async createDatabase(request: CreateDatabaseRequest): Promise<NotionDatabase> {
    return apiClient.post<NotionDatabase>('/databases', request);
  }

  async getDatabase(databaseId: string): Promise<NotionDatabase> {
    return apiClient.get<NotionDatabase>(`/databases/${databaseId}`);
  }

  async queryDatabase(
    databaseId: string,
    params?: QueryDatabaseRequest
  ): Promise<{
    object: string;
    results: any[];
    next_cursor: string | null;
    has_more: boolean;
  }> {
    const { database_id, ...requestBody } = params || { database_id: databaseId };
    return apiClient.post(`/databases/${databaseId}/query`, Object.keys(requestBody).length > 0 ? requestBody : undefined);
  }

  async updateDatabase(
    databaseId: string,
    data: {
      title?: Array<{ type: string; text?: { content: string } }>;
      description?: Array<{ type: string; text?: { content: string } }>;
      properties?: Record<string, unknown>;
    }
  ): Promise<NotionDatabase> {
    return apiClient.patch<NotionDatabase>(`/databases/${databaseId}`, data);
  }
}

export const databaseApi = new DatabaseApi();
