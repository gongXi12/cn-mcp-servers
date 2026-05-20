import { apiClient } from './client';
import {
  CreateTaskRequest,
  CreateTaskResponse,
  GetTaskRequest,
  GetTaskResponse,
  ListTasksRequest,
  ListTasksResponse,
  UpdateTaskRequest,
  UpdateTaskResponse,
  DeleteTaskRequest,
  DeleteTaskResponse,
  CompleteTaskRequest,
  CompleteTaskResponse,
} from '../types/task';

export class TaskApi {
  async createTask(request: CreateTaskRequest): Promise<CreateTaskResponse> {
    return apiClient.post<CreateTaskResponse>('/task/v2/tasks', request);
  }

  async getTask(request: GetTaskRequest): Promise<GetTaskResponse> {
    return apiClient.get<GetTaskResponse>(`/task/v2/tasks/${request.taskId}`);
  }

  async listTasks(request: ListTasksRequest): Promise<ListTasksResponse> {
    return apiClient.get<ListTasksResponse>('/task/v2/tasks', { params: request });
  }

  async updateTask(request: UpdateTaskRequest): Promise<UpdateTaskResponse> {
    const { taskId, ...data } = request;
    return apiClient.put<UpdateTaskResponse>(`/task/v2/tasks/${taskId}`, data);
  }

  async deleteTask(request: DeleteTaskRequest): Promise<DeleteTaskResponse> {
    return apiClient.delete<DeleteTaskResponse>(`/task/v2/tasks/${request.taskId}`);
  }

  async completeTask(request: CompleteTaskRequest): Promise<CompleteTaskResponse> {
    return apiClient.post<CompleteTaskResponse>(`/task/v2/tasks/${request.taskId}/complete`);
  }
}

export const taskApi = new TaskApi();
