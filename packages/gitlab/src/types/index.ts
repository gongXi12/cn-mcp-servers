// GitLab 项目类型
export interface GitLabProject {
  id: number;
  name: string;
  path: string;
  path_with_namespace: string;
  description: string | null;
  visibility: 'private' | 'internal' | 'public';
  owner: GitLabOwner;
  web_url: string;
  http_url_to_repo: string;
  created_at: string;
  last_activity_at: string;
  default_branch: string | null;
  namespace: GitLabNamespace;
  star_count: number;
  forks_count: number;
  avatar_url: string | null;
}

export interface GitLabOwner {
  id: number;
  username: string;
  name: string;
  avatar_url: string | null;
  web_url: string;
  state: string;
}

export interface GitLabNamespace {
  id: number;
  name: string;
  path: string;
  kind: 'user' | 'group';
  full_path: string;
  avatar_url: string | null;
  web_url: string;
}

// GitLab Issue 类型
export interface GitLabIssue {
  id: number;
  iid: number;
  project_id: number;
  title: string;
  description: string | null;
  state: 'opened' | 'closed';
  author: GitLabUser;
  assignees: GitLabUser[];
  labels: string[];
  milestone: GitLabMilestone | null;
  web_url: string;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  due_date: string | null;
  user_notes_count: number;
  discussion_locked: boolean | null;
}

export interface GitLabUser {
  id: number;
  username: string;
  name: string;
  avatar_url: string | null;
  web_url: string;
  state: string;
}

export interface GitLabMilestone {
  id: number;
  iid: number;
  project_id: number;
  title: string;
  description: string | null;
  state: 'active' | 'closed';
  due_date: string | null;
  created_at: string;
  updated_at: string;
  web_url: string;
}

// GitLab Merge Request 类型
export interface GitLabMergeRequest {
  id: number;
  iid: number;
  project_id: number;
  title: string;
  description: string | null;
  state: 'opened' | 'closed' | 'merged';
  author: GitLabUser;
  assignees: GitLabUser[];
  labels: string[];
  milestone: GitLabMilestone | null;
  web_url: string;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  merged_at: string | null;
  target_branch: string;
  source_branch: string;
  target_project_id: number;
  merge_status: 'can_be_merged' | 'unchecked' | 'cannot_be_merged';
  merge_commit_sha: string | null;
  user_notes_count: number;
  discussion_locked: boolean | null;
  draft: boolean;
  work_in_progress: boolean;
}

// API 响应类型
export interface GitLabResponse<T> {
  data: T;
  status: number;
  headers: Record<string, string>;
}

export interface GitLabPaginationInfo {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

// 工具接口定义
export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
}

export interface ToolHandler {
  getTools(): ToolDefinition[];
  handleToolCall(name: string, args: Record<string, unknown>): Promise<unknown>;
}