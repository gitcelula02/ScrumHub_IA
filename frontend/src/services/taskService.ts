import api from './api';
import type { Task } from '../types/index';

export const taskService = {
  async getByProject(projectId: string): Promise<Task[]> {
    const response = await api.get(`/tasks/project/${projectId}`);
    return response.data;
  },

  async create(data: {
    title: string;
    projectId: string;
    statusId?: string;
    priority?: string;
    type?: string;
    description?: string;
    epicId?: string;
  }): Promise<Task> {
    const response = await api.post('/tasks', data);
    return response.data;
  },

  async updateStatus(taskId: string, statusId: string, index: number): Promise<Task> {
    const response = await api.patch(`/tasks/${taskId}/status`, { statusId, index });
    return response.data;
  },

  async remove(taskId: string): Promise<void> {
    await api.delete(`/tasks/${taskId}`);
  }
};
