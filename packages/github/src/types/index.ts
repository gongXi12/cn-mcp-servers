// GitHub 仓库类型
export interface GitHubRepository {
  id: number;
  node_id: string;
  name: string;
  full_name: string;
  owner: GitHubOwner;
  private: boolean;
  html_url: string;
  description: string | null;
  fork: boolean;
  url: string;
  created_at: string;
  updated_at: string;
  pushed_at: string | null;
  homepage: string | null;
  size: number;
  stargazers_count: number;
  watchers_count: number;
  language: string | null;
  forks_count: number;
  open_issues_count: number;
  default_branch: string;
  topics?: string[];
  visibility?: string;
}

export interface GitHubOwner {
  login: string;
  id: number;
  avatar_url: string;
  url: string;
  html_url: string;
  type: string;
}

// GitHub Issue 类型
export interface GitHubIssue {
  id: number;
  node_id: string;
  number: number;
  title: string;
  body: string | null;
  state: 'open' | 'closed';
  user: GitHubOwner;
  labels: GitHubLabel[];
  assignees: GitHubOwner[];
  milestone: GitHubMilestone | null;
  html_url: string;
  url: string;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  comments: number;
  pull_request?: {
    url: string;
    html_url: string;
  };
}

export interface GitHubLabel {
  id: number;
  name: string;
  color: string;
  description: string | null;
}

export interface GitHubMilestone {
  id: number;
  number: number;
  title: string;
  description: string | null;
  state: 'open' | 'closed';
  due_on: string | null;
}

// GitHub Pull Request 类型
export interface GitHubPullRequest {
  id: number;
  node_id: string;
  number: number;
  title: string;
  body: string | null;
  state: 'open' | 'closed' | 'merged';
  user: GitHubOwner;
  labels: GitHubLabel[];
  assignees: GitHubOwner[];
  milestone: GitHubMilestone | null;
  html_url: string;
  url: string;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  merged_at: string | null;
  head: GitHubPRRef;
  base: GitHubPRRef;
  mergeable: boolean | null;
  merged: boolean;
  merge_commit_sha: string | null;
  draft: boolean;
}

export interface GitHubPRRef {
  label: string;
  ref: string;
  sha: string;
  user: GitHubOwner;
  repo: GitHubRepository;
}

// API 响应类型
export interface GitHubResponse<T> {
  data: T;
  status: number;
  headers: Record<string, string>;
}

export interface GitHubListResponse<T> {
  items: T[];
  totalCount?: number;
  incompleteResults?: boolean;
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
