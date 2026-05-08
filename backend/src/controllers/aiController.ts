import { Response } from 'express';
import { aiService } from '../services/aiService.js';
import { prisma } from '../config/db.js';
import { AuthRequest } from '../middleware/auth.js';

export const aiController = {
  async chat(req: AuthRequest, res: Response) {
    try {
      const { message, history, projectId } = req.body;
      
      let context = "No specific project selected.";
      if (projectId) {
        const project = await prisma.project.findFirst({ where: { id: projectId } });
        const tasks = await prisma.task.findMany({ 
          where: { projectId },
          take: 20 
        });
        context = `Project: ${project?.name}. Current tasks: ${tasks.map((t: any) => t.title).join(', ')}`;
      }

      const response = await aiService.chat(message, history, context);
      res.json({ response });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async suggestTasks(req: AuthRequest, res: Response) {
    try {
      const { projectId, sprintGoal } = req.body;
      const project = await prisma.project.findFirst({ where: { id: projectId } });
      
      const tasks = await aiService.generateTasks(project?.description || project?.name || '', sprintGoal);
      res.json(tasks);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async suggestEpics(req: AuthRequest, res: Response) {
    try {
      const { projectId } = req.body;
      const project = await prisma.project.findFirst({ where: { id: projectId } });
      
      const epics = await aiService.generateEpics(project?.description || project?.name || '');
      res.json(epics);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
};
