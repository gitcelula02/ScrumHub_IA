import { Response } from 'express';
import { prisma } from '../config/db.js';
import { AuthRequest } from '../middleware/auth.js';

export const taskController = {
  async create(req: AuthRequest, res: Response) {
    try {
      const { title, description, projectId, statusId, priority, type, epicId } = req.body;
      const userId = req.userId!;

      const lastTask = await prisma.task.findFirst({
        where: { projectId, statusId: statusId ?? 'todo' },
        orderBy: { index: 'desc' }
      });

      const task = await prisma.task.create({
        data: {
          title,
          description: description ?? null,
          projectId,
          epicId: epicId ?? null,
          statusId: statusId ?? 'todo',
          priority: priority ?? 'medium',
          type: type ?? 'task',
          index: (lastTask?.index ?? -1) + 1,
          createdByUserId: userId,
        }
      });

      res.status(201).json({ ...task, _id: task.id });
    } catch (error: any) {
      console.error('[TaskController] Create failed:', error.message);
      res.status(500).json({ error: 'Failed to create task.' });
    }
  },

  async listByProject(req: AuthRequest, res: Response) {
    try {
      const { projectId } = req.params;
      const tasks = await prisma.task.findMany({
        where: { projectId: projectId as string },
        orderBy: [{ statusId: 'asc' }, { index: 'asc' }]
      });
      res.json(tasks.map(t => ({ ...t, _id: t.id })));
    } catch (error: any) {
      console.error('[TaskController] ListByProject failed:', error.message);
      res.status(500).json({ error: 'Failed to fetch tasks.' });
    }
  },

  async updateStatus(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const { statusId, index } = req.body;

      const task = await prisma.task.update({
        where: { id: id as string },
        data: { statusId, index }
      });

      // Real-time broadcast
      if ((req as any).io) {
        (req as any).io.to(`project:${task.projectId}`).emit('task-updated', { ...task, _id: task.id });
      }

      res.json({ ...task, _id: task.id });
    } catch (error: any) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'Task not found.' });
      }
      console.error('[TaskController] UpdateStatus failed:', error.message);
      res.status(500).json({ error: 'Failed to update task.' });
    }
  },

  async remove(req: AuthRequest, res: Response) {
    try {
      await prisma.task.delete({ where: { id: req.params.id as string } });
      res.json({ message: 'Task deleted.' });
    } catch (error: any) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'Task not found.' });
      }
      console.error('[TaskController] Delete failed:', error.message);
      res.status(500).json({ error: 'Failed to delete task.' });
    }
  }
};
