import { apiClient } from './client';
import { GitLabProject } from '../types';

export interface CreateProjectRequest {
  name: string;
  description?: string;
  visibility?: 'private' | 'internal' | 'public';
  namespace_id?: number;
  initialize_with_readme?: boolean;
  default_branch?: string;
  issues_enabled?: boolean;
  merge_requests_enabled?: boolean;
  wiki_enabled?: boolean;
}

export interface ListProjectsRequest {
  visibility?: 'private' | 'internal' | 'public';
  owned?: boolean;
  starred?: boolean;
  membership?: boolean;
  search?: string;
  sort?: 'asc' | 'desc';
  order_by?: 'id' | 'name' | 'path' | 'created_at' | 'updated_at' | 'last_activity_at';
  per_page?: number;
  page?: number;
}

export interface UpdateProjectRequest {
  projectId: string;
  name?: string;
  description?: string;
  visibility?: 'private' | 'internal' | 'public';
  default_branch?: string;
  issues_enabled?: boolean;
  merge_requests_enabled?: boolean;
  wiki_enabled?: boolean;
}

export interface GetProjectRequest {
  projectId: string;
}

export interface DeleteProjectRequest {
  projectId: string;
}

export class ProjectApi {
  async getProject(request: GetProjectRequest): Promise<GitLabProject> {
    return apiClient.get<GitLabProject>(`/projects/${encodeURIComponent(request.projectId)}`);
  }

  async listProjects(request?: ListProjectsRequest): Promise<GitLabProject[]> {
    const params = new URLSearchParams();
    if (request) {
      Object.entries(request).forEach(([key, value]) => {
        if (value !== undefined) {
          params.append(key, String(value));
        }
      });
    }
    const queryString = params.toString();
    const url = queryString ? `/projects?${queryString}` : '/projects';
    return apiClient.get<GitLabProject[]>(url);
  }

  async createProject(request: CreateProjectRequest): Promise<GitLabProject> {
    return apiClient.post<GitLabProject>('/projects', request);
  }

  async updateProject(request: UpdateProjectRequest): Promise<GitLabProject> {
    const { projectId, ...data } = request;
    return apiClient.put<GitLabProject>(`/projects/${encodeURIComponent(projectId)}`, data);
  }

  async deleteProject(request: DeleteProjectRequest): Promise<void> {
    await apiClient.delete(`/projects/${encodeURIComponent(request.projectId)}`);
  }

  async listUserProjects(userId: string, perPage?: number, page?: number): Promise<GitLabProject[]> {
    const params = new URLSearchParams();
    if (perPage) params.append('per_page', String(perPage));
    if (page) params.append('page', String(page));
    const queryString = params.toString();
    const url = queryString ? `/users/${userId}/projects?${queryString}` : `/users/${userId}/projects`;
    return apiClient.get<GitLabProject[]>(url);
  }

  async listGroupProjects(groupId: string, perPage?: number, page?: number): Promise<GitLabProject[]> {
    const params = new URLSearchParams();
    if (perPage) params.append('per_page', String(perPage));
    if (page) params.append('page', String(page));
    const queryString = params.toString();
    const url = queryString ? `/groups/${encodeURIComponent(groupId)}/projects?${queryString}` : `/groups/${encodeURIComponent(groupId)}/projects`;
    return apiClient.get<GitLabProject[]>(url);
  }
}

export const projectApi = new ProjectApi();