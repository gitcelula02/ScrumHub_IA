import { Request, Response } from 'express';
import { projectService } from '../services/projectService.js';
import { aiService } from '../services/ai.js';

export const projectController = {
  async createProject(req: Request, res: Response) {
    try {
      const project = await projectService.createProject(req.body);
      res.status(201).json(project);
    } catch (error: any) {
      console.error('Create Project Error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  async getProjects(_req: Request, res: Response) {
    try {
      const projects = await projectService.getAllProjects();
      res.json(projects);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async getProjectDetails(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const project = await projectService.getProjectDetails(id as string);
      if (!project) return res.status(404).json({ error: 'Project not found' });
      res.json(project);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async chatWithProject(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { message } = req.body;

      const { performRAGSearch } = await import('../utils/rag.js');
      const contextChunks = await performRAGSearch(id as string, message);

      const contextText = contextChunks
        .map((c: any) => `[Origen: ${JSON.parse(c.metadata).type}] ${c.content}`)
        .join('\n\n');

      const systemPrompt = `
        Eres el Asistente AI de ScrumHub. Tienes acceso al contexto actual del proyecto.
        Responde de forma concisa y profesional. Si no sabes algo, admítelo.
        
        CONTEXTO DEL PROYECTO:
        ${contextText}
      `;

      const response = await aiService.chatCompletion(systemPrompt, message);
      res.json({ response });
    } catch (error: any) {
      console.error('Chat Error:', error);
      res.status(500).json({ error: error.message });
    }
  },

  async updateTaskStatus(req: any, res: Response) {
    try {
      const { taskId } = req.params;
      const task = await projectService.updateTaskStatus(taskId as string, req.body.status);
      
      // Emit event to project room
      if (req.io) {
        req.io.to(`project:${task.projectId}`).emit('task-updated', task);
      }
      
      res.json(task);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async generateProjectReport(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const project = await projectService.getProjectDetails(id as string);
      if (!project) return res.status(404).json({ error: 'Project not found' });

      const tasks = project.epics.flatMap((e) => e.tasks);
      const stats = {
        total: tasks.length,
        todo: tasks.filter((t) => t.status === 'todo').length,
        inProgress: tasks.filter((t) => t.status === 'in-progress').length,
        done: tasks.filter((t) => t.status === 'done').length,
      };

      const systemPrompt = `
        Eres un Consultor Senior de Estrategia Ágil. Analiza los datos del proyecto "${project.name}" y genera un REPORTE EJECUTIVO.
        Usa un tono profesional, directo y orientado a resultados.
      `;

      const userPrompt = `
        MÉTRICAS: ${JSON.stringify(stats)}
        TAREAS: ${tasks.map((t) => `[${t.status}] ${t.title}`).join(', ')}
      `;

      const report = await aiService.chatCompletion(systemPrompt, userPrompt);
      res.json({ report });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async createTask(req: any, res: Response) {
    try {
      const { projectId } = req.params;
      const task = await projectService.createTask(projectId as string, req.body);
      
      if (req.io) {
        req.io.to(`project:${projectId}`).emit('task-created', task);
      }
      
      res.status(201).json(task);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async createSprint(req: Request, res: Response) {
    try {
      const { projectId } = req.params;
      const sprint = await projectService.createSprint(projectId as string, req.body);
      res.status(201).json(sprint);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async createEpic(req: any, res: Response) {
    try {
      const { projectId } = req.params;
      const epic = await projectService.createEpic(projectId as string, req.body);
      
      if (req.io) {
        req.io.to(`project:${projectId}`).emit('epic-created', epic);
      }
      
      res.status(201).json(epic);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async refineBacklog(req: Request, res: Response) {
    try {
      const { projectId } = req.params;
      const result = await projectService.refineBacklog(projectId as string);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  },

  async getProjectActivity(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { activityService } = await import('../services/activityService.js');
      const activity = await activityService.getProjectActivity(id as string);
      res.json(activity);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
};
