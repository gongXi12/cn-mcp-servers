// 共享类型
export interface TaskMember {
  id: string;
  type: string;
  role: string;
}

export interface TaskOrigin {
  platform_i18n_name: Record<string, string>;
  href?: {
    url: string;
    title: string;
  };
}

export interface TaskDue {
  timestamp: string;
  timezone?: string;
}

export interface TaskTasklist {
  tasklist_guid: string;
  section_guid?: string;
}

export interface Task {
  guid: string;
  summary: string;
  description?: string;
  due?: TaskDue;
  members?: TaskMember[];
  origin?: TaskOrigin;
  customComplete?: TaskOrigin;
  repeatRule?: string;
  tasklists?: TaskTasklist[];
}

export interface CreateTaskRequest {
  summary: string;
  description?: string;
  due?: TaskDue;
  members?: Array<{
    id: string;
    type: 'user';
    role: 'assignee' | 'follower';
  }>;
  origin?: TaskOrigin;
  customComplete?: TaskOrigin;
  repeatRule?: string;
  tasklists?: TaskTasklist[];
}

export interface CreateTaskResponse {
  task: Task;
}

export interface GetTaskRequest {
  taskId: string;
}

export interface GetTaskResponse {
  task: Task;
}

export interface ListTasksRequest {
  pageToken?: string;
  pageSize?: number;
}

export interface ListTasksResponse {
  items: GetTaskResponse[];
  pageToken?: string;
  hasMore: boolean;
}

export interface UpdateTaskRequest {
  taskId: string;
  summary?: string;
  description?: string;
  due?: TaskDue;
  members?: Array<{
    id: string;
    type: 'user';
    role: 'assignee' | 'follower';
  }>;
  origin?: TaskOrigin;
  customComplete?: TaskOrigin;
  repeatRule?: string;
  tasklists?: TaskTasklist[];
}

export interface UpdateTaskResponse {
  task: Task;
}

export interface DeleteTaskRequest {
  taskId: string;
}

export interface DeleteTaskResponse {
  taskId: string;
}

export interface CompleteTaskRequest {
  taskId: string;
}

export interface CompleteTaskResponse {
  taskId: string;
  completedAt: string;
}
