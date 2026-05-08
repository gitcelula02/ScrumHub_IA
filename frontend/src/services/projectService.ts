import api from './api';
import type { Project } from '../types/index';

export const projectService = {
  async list(): Promise<Project[]> {
    const response = await api.get('/projects');
    return response.data;
  },

  async create(data: { name: string; description?: string }): Promise<Project> {
    const response = await api.post('/projects', data);
    return response.data;
  },

  async getById(id: string): Promise<Project> {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  }
};
