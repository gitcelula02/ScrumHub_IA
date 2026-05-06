import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export interface Project {
  id: string;
  name: string;
  description: string;
  slug: string;
  createdAt: string;
}

export interface CreateProjectDTO {
  name: string;
  description: string;
  slug: string;
  generateAI?: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string;
  epicId?: string | null;
}

export interface Epic {
  id: string;
  name: string;
  description: string | null;
  tasks: Task[];
}

export interface ProjectDetails extends Project {
  epics: Epic[];
  sprints: Sprint[];
}

export interface Sprint {
  id: string;
  name: string;
  goal?: string;
  status: string;
  startDate?: string;
  endDate?: string;
  tasks?: Task[];
}

export const projectService = {
  async getProjects(): Promise<Project[]> {
    const response = await api.get('/projects');
    return response.data;
  },

  async createProject(data: CreateProjectDTO): Promise<Project> {
    const response = await api.post('/projects', data);
    return response.data;
  },

  async getProjectDetails(id: string): Promise<ProjectDetails> {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  },

  async chatWithProject(id: string, message: string): Promise<string> {
    const response = await api.post(`/projects/${id}/chat`, { message });
    return response.data.response;
  },

  async updateTaskStatus(taskId: string, status: string): Promise<Task> {
    const response = await api.patch(`/projects/tasks/${taskId}`, { status });
    return response.data;
  },

  async createSprint(projectId: string, data: Record<string, unknown>): Promise<Sprint> {
    const response = await api.post(`/projects/${projectId}/sprints`, data);
    return response.data;
  },

  async createTask(projectId: string, data: Partial<Task>): Promise<Task> {
    const response = await api.post(`/projects/${projectId}/tasks`, data);
    return response.data;
  },

  async createEpic(projectId: string, data: { name: string, description?: string }): Promise<Epic> {
    const response = await api.post(`/projects/${projectId}/epics`, data);
    return response.data;
  },

  async refineBacklog(projectId: string): Promise<{ suggestion: string }> {
    const response = await api.post(`/projects/${projectId}/refine`);
    return response.data;
  },

  async getProjectReport(projectId: string): Promise<{ report: string }> {
    const response = await api.get(`/projects/${projectId}/report`);
    return response.data;
  }
};
