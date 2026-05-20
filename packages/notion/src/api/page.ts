import { apiClient } from './client';
import {
  NotionPage,
  CreatePageRequest,
  Block,
  AppendBlocksRequest,
  PaginationParams,
} from '../types';

export class PageApi {
  async createPage(request: CreatePageRequest): Promise<NotionPage> {
    return apiClient.post<NotionPage>('/pages', request);
  }

  async getPage(pageId: string): Promise<NotionPage> {
    return apiClient.get<NotionPage>(`/pages/${pageId}`);
  }

  async updatePage(
    pageId: string,
    properties: Record<string, unknown>
  ): Promise<NotionPage> {
    return apiClient.patch<NotionPage>(`/pages/${pageId}`, { properties });
  }

  async archivePage(pageId: string): Promise<{ id: string; archived: boolean }> {
    return apiClient.patch(`/pages/${pageId}`, { archived: true });
  }

  async getPageBlocks(
    pageId: string,
    params?: PaginationParams
  ): Promise<{
    object: string;
    results: Block[];
    next_cursor: string | null;
    has_more: boolean;
  }> {
    return apiClient.get(`/blocks/${pageId}/children`, { params });
  }

  async appendBlocks(request: AppendBlocksRequest): Promise<{
    object: string;
    results: Block[];
  }> {
    const { block_id, children } = request;
    return apiClient.patch(`/blocks/${block_id}/children`, { children });
  }

  async getBlock(blockId: string): Promise<Block> {
    return apiClient.get<Block>(`/blocks/${blockId}`);
  }

  async deleteBlock(blockId: string): Promise<{ id: string; deleted: boolean }> {
    return apiClient.delete(`/blocks/${blockId}`);
  }
}

export const pageApi = new PageApi();
