import api from './api';

export const aiService = {
  async chat(message: string, history: any[], projectId?: string) {
    const response = await api.post('/ai/chat', { message, history, projectId });
    return response.data.response;
  },

  async suggestTasks(projectId: string, sprintGoal: string) {
    const response = await api.post('/ai/suggest-tasks', { projectId, sprintGoal });
    return response.data;
  },

  async suggestEpics(projectId: string) {
    const response = await api.post('/ai/suggest-epics', { projectId });
    return response.data;
  }
};
