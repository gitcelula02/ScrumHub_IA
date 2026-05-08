export interface User {
  id: number;
  email: string;
  username: string;
  avatarUrl?: string;
}

export interface Project {
  _id: string;
  name: string;
  description?: string;
  slug: string;
  createdByUserId: number;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  _id: string;
  title: string;
  description?: string;
  projectId: string;
  statusId: 'todo' | 'in-progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  index: number;
  createdByUserId: number;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}
