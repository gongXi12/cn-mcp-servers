import { apiClient } from './client';
import { GitHubRepository } from '../types';

export interface CreateRepositoryRequest {
  name: string;
  description?: string;
  homepage?: string;
  private?: boolean;
  has_issues?: boolean;
  has_projects?: boolean;
  has_wiki?: boolean;
  auto_init?: boolean;
  gitignore_template?: string;
  license_template?: string;
}

export interface ListRepositoriesRequest {
  visibility?: 'all' | 'public' | 'private';
  affiliation?: 'owner' | 'collaborator' | 'organization_member';
  type?: 'all' | 'owner' | 'public' | 'private' | 'member';
  sort?: 'created' | 'updated' | 'pushed' | 'full_name';
  direction?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}

export interface UpdateRepositoryRequest {
  owner: string;
  repo: string;
  name?: string;
  description?: string;
  homepage?: string;
  private?: boolean;
  has_issues?: boolean;
  has_projects?: boolean;
  has_wiki?: boolean;
  default_branch?: string;
}

export interface GetRepositoryRequest {
  owner: string;
  repo: string;
}

export interface DeleteRepositoryRequest {
  owner: string;
  repo: string;
}

export class RepositoryApi {
  async getRepository(request: GetRepositoryRequest): Promise<GitHubRepository> {
    return apiClient.get<GitHubRepository>(`/repos/${request.owner}/${request.repo}`);
  }

  async listRepositories(request?: ListRepositoriesRequest): Promise<GitHubRepository[]> {
    const params = new URLSearchParams();
    if (request) {
      Object.entries(request).forEach(([key, value]) => {
        if (value !== undefined) {
          params.append(key, String(value));
        }
      });
    }
    const queryString = params.toString();
    const url = queryString ? `/user/repos?${queryString}` : '/user/repos';
    return apiClient.get<GitHubRepository[]>(url);
  }

  async createRepository(request: CreateRepositoryRequest): Promise<GitHubRepository> {
    return apiClient.post<GitHubRepository>('/user/repos', request);
  }

  async updateRepository(request: UpdateRepositoryRequest): Promise<GitHubRepository> {
    const { owner, repo, ...data } = request;
    return apiClient.patch<GitHubRepository>(`/repos/${owner}/${repo}`, data);
  }

  async deleteRepository(request: DeleteRepositoryRequest): Promise<void> {
    await apiClient.delete(`/repos/${request.owner}/${request.repo}`);
  }

  async listUserRepositories(username: string, perPage?: number, page?: number): Promise<GitHubRepository[]> {
    const params = new URLSearchParams();
    if (perPage) params.append('per_page', String(perPage));
    if (page) params.append('page', String(page));
    const queryString = params.toString();
    const url = queryString ? `/users/${username}/repos?${queryString}` : `/users/${username}/repos`;
    return apiClient.get<GitHubRepository[]>(url);
  }

  async listOrgRepositories(org: string, perPage?: number, page?: number): Promise<GitHubRepository[]> {
    const params = new URLSearchParams();
    if (perPage) params.append('per_page', String(perPage));
    if (page) params.append('page', String(page));
    const queryString = params.toString();
    const url = queryString ? `/orgs/${org}/repos?${queryString}` : `/orgs/${org}/repos`;
    return apiClient.get<GitHubRepository[]>(url);
  }
}

export const repositoryApi = new RepositoryApi();
