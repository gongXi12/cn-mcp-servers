import { apiClient } from './client';
import { GitHubPullRequest } from '../types';

export interface CreatePullRequestRequest {
  owner: string;
  repo: string;
  title: string;
  body?: string;
  head: string;
  base: string;
  draft?: boolean;
  maintainer_can_modify?: boolean;
}

export interface GetPullRequestRequest {
  owner: string;
  repo: string;
  pullNumber: number;
}

export interface ListPullRequestsRequest {
  owner: string;
  repo: string;
  state?: 'open' | 'closed' | 'all';
  head?: string;
  base?: string;
  sort?: 'created' | 'updated' | 'popularity' | 'long-running';
  direction?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}

export interface UpdatePullRequestRequest {
  owner: string;
  repo: string;
  pullNumber: number;
  title?: string;
  body?: string;
  state?: 'open' | 'closed';
  base?: string;
  maintainer_can_modify?: boolean;
}

export interface MergePullRequestRequest {
  owner: string;
  repo: string;
  pullNumber: number;
  commit_title?: string;
  commit_message?: string;
  merge_method?: 'merge' | 'squash' | 'rebase';
}

export class PullRequestApi {
  async getPullRequest(request: GetPullRequestRequest): Promise<GitHubPullRequest> {
    const { owner, repo, pullNumber } = request;
    return apiClient.get<GitHubPullRequest>(`/repos/${owner}/${repo}/pulls/${pullNumber}`);
  }

  async listPullRequests(request: ListPullRequestsRequest): Promise<GitHubPullRequest[]> {
    const { owner, repo, ...params } = request;
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    const url = queryString
      ? `/repos/${owner}/${repo}/pulls?${queryString}`
      : `/repos/${owner}/${repo}/pulls`;
    return apiClient.get<GitHubPullRequest[]>(url);
  }

  async createPullRequest(request: CreatePullRequestRequest): Promise<GitHubPullRequest> {
    const { owner, repo, ...data } = request;
    return apiClient.post<GitHubPullRequest>(`/repos/${owner}/${repo}/pulls`, data);
  }

  async updatePullRequest(request: UpdatePullRequestRequest): Promise<GitHubPullRequest> {
    const { owner, repo, pullNumber, ...data } = request;
    return apiClient.patch<GitHubPullRequest>(`/repos/${owner}/${repo}/pulls/${pullNumber}`, data);
  }

  async mergePullRequest(request: MergePullRequestRequest): Promise<{ merged: boolean; message: string; sha?: string }> {
    const { owner, repo, pullNumber, ...data } = request;
    return apiClient.put<{ merged: boolean; message: string; sha?: string }>(
      `/repos/${owner}/${repo}/pulls/${pullNumber}/merge`,
      data
    );
  }

  async closePullRequest(owner: string, repo: string, pullNumber: number): Promise<GitHubPullRequest> {
    return this.updatePullRequest({ owner, repo, pullNumber, state: 'closed' });
  }
}

export const pullRequestApi = new PullRequestApi();
