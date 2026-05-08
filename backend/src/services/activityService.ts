import { prisma } from '../config/db.js';

// Graceful no-op activity logger using PostgreSQL Settings table
// Falls back to console.log if DB is unavailable
export const activityService = {
  async log(data: {
    projectId: string;
    userId?: string | number;
    action: string;
    entity: 'task' | 'epic' | 'sprint' | 'project';
    entityId?: string;
    details?: Record<string, any>;
  }) {
    try {
      await prisma.settings.create({
        data: {
          type: 'activity_log',
          scopeId: typeof data.userId === 'number' ? data.userId : 0,
          name: `${data.action}:${data.entity}:${data.projectId}`,
          config: {
            projectId: data.projectId,
            entityId: data.entityId,
            details: data.details ?? {},
            timestamp: new Date().toISOString(),
          }
        }
      });
    } catch {
      // Non-critical: log to console but don't break the main flow
      console.log(`[Activity] ${data.action} on ${data.entity}`, data.details);
    }
  },

  async getProjectActivity(projectId: string) {
    try {
      const logs = await prisma.settings.findMany({
        where: {
          type: 'activity_log',
          name: { contains: projectId }
        },
        orderBy: { updatedAt: 'desc' },
        take: 50
      });
      return logs.map(l => ({
        ...(l.config as Record<string, unknown>),
        id: l.id,
        createdAt: l.updatedAt
      }));
    } catch {
      return [];
    }
  }
};
