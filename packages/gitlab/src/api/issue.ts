import { apiClient } from './client';
import { GitLabIssue } from '../types';

export interface CreateIssueRequest {
  projectId: string;
  title: string;
  description?: string;
  assignee_ids?: number[];
  label_ids?: number[];
  labels?: string;
  milestone_id?: number;
  due_date?: string;
  confidential?: boolean;
}

export interface GetIssueRequest {
  projectId: string;
  issueIid: number;
}

export interface ListIssuesRequest {
  projectId: string;
  state?: 'opened' | 'closed';
  labels?: string;
  sort?: 'asc' | 'desc';
  order_by?: 'created_at' | 'updated_at';
  milestone?: string;
  assignee_id?: number;
  author_id?: number;
  search?: string;
  created_after?: string;
  created_before?: string;
  updated_after?: string;
  updated_before?: string;
  per_page?: number;
  page?: number;
}

export interface UpdateIssueRequest {
  projectId: string;
  issueIid: number;
  title?: string;
  description?: string;
  state_event?: 'close' | 'reopen';
  assignee_ids?: number[];
  label_ids?: number[];
  labels?: string;
  milestone_id?: number | null;
  due_date?: string | null;
  confidential?: boolean;
}

export class IssueApi {
  async getIssue(request: GetIssueRequest): Promise<GitLabIssue> {
    const { projectId, issueIid } = request;
    return apiClient.get<GitLabIssue>(`/projects/${encodeURIComponent(projectId)}/issues/${issueIid}`);
  }

  async listIssues(request: ListIssuesRequest): Promise<GitLabIssue[]> {
    const { projectId, ...params } = request;
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    const url = queryString
      ? `/projects/${encodeURIComponent(projectId)}/issues?${queryString}`
      : `/projects/${encodeURIComponent(projectId)}/issues`;
    return apiClient.get<GitLabIssue[]>(url);
  }

  async createIssue(request: CreateIssueRequest): Promise<GitLabIssue> {
    const { projectId, ...data } = request;
    return apiClient.post<GitLabIssue>(`/projects/${encodeURIComponent(projectId)}/issues`, data);
  }

  async updateIssue(request: UpdateIssueRequest): Promise<GitLabIssue> {
    const { projectId, issueIid, ...data } = request;
    return apiClient.put<GitLabIssue>(`/projects/${encodeURIComponent(projectId)}/issues/${issueIid}`, data);
  }

  async closeIssue(projectId: string, issueIid: number): Promise<GitLabIssue> {
    return this.updateIssue({ projectId, issueIid, state_event: 'close' });
  }

  async reopenIssue(projectId: string, issueIid: number): Promise<GitLabIssue> {
    return this.updateIssue({ projectId, issueIid, state_event: 'reopen' });
  }
}

export const issueApi = new IssueApi();