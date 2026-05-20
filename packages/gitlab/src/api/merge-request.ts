import { apiClient } from './client';
import { GitLabMergeRequest } from '../types';

export interface CreateMergeRequestRequest {
  projectId: string;
  source_branch: string;
  target_branch: string;
  title: string;
  description?: string;
  assignee_ids?: number[];
  label_ids?: number[];
  labels?: string;
  milestone_id?: number;
  remove_source_branch?: boolean;
  squash?: boolean;
  draft?: boolean;
}

export interface GetMergeRequestRequest {
  projectId: string;
  mrIid: number;
}

export interface ListMergeRequestsRequest {
  projectId: string;
  state?: 'opened' | 'closed' | 'merged';
  labels?: string;
  sort?: 'asc' | 'desc';
  order_by?: 'created_at' | 'updated_at';
  milestone?: string;
  assignee_id?: number;
  author_id?: number;
  source_branch?: string;
  target_branch?: string;
  search?: string;
  created_after?: string;
  created_before?: string;
  updated_after?: string;
  updated_before?: string;
  per_page?: number;
  page?: number;
}

export interface UpdateMergeRequestRequest {
  projectId: string;
  mrIid: number;
  title?: string;
  description?: string;
  target_branch?: string;
  assignee_ids?: number[];
  label_ids?: number[];
  labels?: string;
  milestone_id?: number | null;
  state_event?: 'close' | 'reopen';
  remove_source_branch?: boolean;
  squash?: boolean;
  discussion_locked?: boolean;
}

export interface AcceptMergeRequestRequest {
  projectId: string;
  mrIid: number;
  merge_commit_message?: string;
  squash_commit_message?: string;
  squash?: boolean;
  should_remove_source_branch?: boolean;
  merge_when_pipeline_succeeds?: boolean;
}

export class MergeRequestApi {
  async getMergeRequest(request: GetMergeRequestRequest): Promise<GitLabMergeRequest> {
    const { projectId, mrIid } = request;
    return apiClient.get<GitLabMergeRequest>(`/projects/${encodeURIComponent(projectId)}/merge_requests/${mrIid}`);
  }

  async listMergeRequests(request: ListMergeRequestsRequest): Promise<GitLabMergeRequest[]> {
    const { projectId, ...params } = request;
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    const url = queryString
      ? `/projects/${encodeURIComponent(projectId)}/merge_requests?${queryString}`
      : `/projects/${encodeURIComponent(projectId)}/merge_requests`;
    return apiClient.get<GitLabMergeRequest[]>(url);
  }

  async createMergeRequest(request: CreateMergeRequestRequest): Promise<GitLabMergeRequest> {
    const { projectId, ...data } = request;
    return apiClient.post<GitLabMergeRequest>(`/projects/${encodeURIComponent(projectId)}/merge_requests`, data);
  }

  async updateMergeRequest(request: UpdateMergeRequestRequest): Promise<GitLabMergeRequest> {
    const { projectId, mrIid, ...data } = request;
    return apiClient.put<GitLabMergeRequest>(`/projects/${encodeURIComponent(projectId)}/merge_requests/${mrIid}`, data);
  }

  async acceptMergeRequest(request: AcceptMergeRequestRequest): Promise<GitLabMergeRequest> {
    const { projectId, mrIid, ...data } = request;
    return apiClient.put<GitLabMergeRequest>(`/projects/${encodeURIComponent(projectId)}/merge_requests/${mrIid}/merge`, data);
  }

  async closeMergeRequest(projectId: string, mrIid: number): Promise<GitLabMergeRequest> {
    return this.updateMergeRequest({ projectId, mrIid, state_event: 'close' });
  }
}

export const mergeRequestApi = new MergeRequestApi();