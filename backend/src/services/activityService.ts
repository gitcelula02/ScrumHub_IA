import ActivityLog from '../models/ActivityLog.js';

export const activityService = {
  async log(data: { 
    projectId: string; 
    userId?: string; 
    action: string; 
    entity: 'task' | 'epic' | 'sprint' | 'project'; 
    entityId?: string; 
    details?: any;
  }) {
    try {
      await ActivityLog.create(data);
    } catch (error) {
      console.error('Failed to log activity:', error);
    }
  },

  async getProjectActivity(projectId: string) {
    return ActivityLog.find({ projectId })
      .sort({ createdAt: -1 })
      .limit(50);
  }
};
