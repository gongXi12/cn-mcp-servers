import { apiClient } from './client';
import { GitHubIssue } from '../types';

export interface CreateIssueRequest {
  owner: string;
  repo: string;
  title: string;
  body?: string;
  assignees?: string[];
  labels?: string[];
  milestone?: number;
}

export interface GetIssueRequest {
  owner: string;
  repo: string;
  issueNumber: number;
}

export interface ListIssuesRequest {
  owner: string;
  repo: string;
  state?: 'open' | 'closed' | 'all';
  labels?: string;
  sort?: 'created' | 'updated' | 'comments';
  direction?: 'asc' | 'desc';
  since?: string;
  milestone?: string;
  assignee?: string;
  creator?: string;
  mentioned?: string;
  per_page?: number;
  page?: number;
}

export interface UpdateIssueRequest {
  owner: string;
  repo: string;
  issueNumber: number;
  title?: string;
  body?: string;
  state?: 'open' | 'closed';
  assignees?: string[];
  labels?: string[];
  milestone?: number | null;
}

export interface DeleteIssueRequest {
  owner: string;
  repo: string;
  issueNumber: number;
}

export class IssueApi {
  async getIssue(request: GetIssueRequest): Promise<GitHubIssue> {
    const { owner, repo, issueNumber } = request;
    return apiClient.get<GitHubIssue>(`/repos/${owner}/${repo}/issues/${issueNumber}`);
  }

  async listIssues(request: ListIssuesRequest): Promise<GitHubIssue[]> {
    const { owner, repo, ...params } = request;
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    const url = queryString
      ? `/repos/${owner}/${repo}/issues?${queryString}`
      : `/repos/${owner}/${repo}/issues`;
    return apiClient.get<GitHubIssue[]>(url);
  }

  async createIssue(request: CreateIssueRequest): Promise<GitHubIssue> {
    const { owner, repo, ...data } = request;
    return apiClient.post<GitHubIssue>(`/repos/${owner}/${repo}/issues`, data);
  }

  async updateIssue(request: UpdateIssueRequest): Promise<GitHubIssue> {
    const { owner, repo, issueNumber, ...data } = request;
    return apiClient.patch<GitHubIssue>(`/repos/${owner}/${repo}/issues/${issueNumber}`, data);
  }

  async closeIssue(owner: string, repo: string, issueNumber: number): Promise<GitHubIssue> {
    return this.updateIssue({ owner, repo, issueNumber, state: 'closed' });
  }

  async reopenIssue(owner: string, repo: string, issueNumber: number): Promise<GitHubIssue> {
    return this.updateIssue({ owner, repo, issueNumber, state: 'open' });
  }
}

export const issueApi = new IssueApi();
