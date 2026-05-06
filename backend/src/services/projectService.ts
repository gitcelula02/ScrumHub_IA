import { prisma } from '../config/db.js';
import { aiService } from './ai.js';
import { syncToVectorStore } from '../utils/rag.js';
import { activityService } from './activityService.js';

export const projectService = {
  async createProject(data: { name: string; description?: string; slug: string; generateAI?: boolean }) {
    const { name, description, slug, generateAI = false } = data;

    const project = await prisma.project.create({
      data: { name, description, slug },
    });

    await activityService.log({
      projectId: project.id,
      action: 'PROJECT_CREATED',
      entity: 'project',
      details: { name, hasDescription: !!description, generateAI }
    });

    if (description) {
      await syncToVectorStore(project.id, description, {
        type: 'project_description',
        name: project.name,
      });
    }

    if (generateAI && description) {
      await this.generateAIScoping(project.id, description);
    }

    return project;
  },

  async generateAIScoping(projectId: string, description: string) {
    try {
      // Security: Sanitize input to prevent prompt injection
      const sanitizedDescription = description
        .replace(/<[^>]*>?/gm, '') // Remove HTML tags
        .replace(/[\{\}\[\]\(\)\<\>]/g, '') // Remove brackets/operators used in injection
        .substring(0, 2000); // Limit length

      const systemPrompt = "Eres un Senior Product Owner experto en metodologías ágiles y desglose de requerimientos.";
      const userPrompt = `Analiza la siguiente descripción de proyecto y genera una estructura Scrum profesional. 
      Genera 3-5 Epics y para cada Epic genera 2-3 User Stories detalladas.
      
      Descripción del Proyecto: ${sanitizedDescription}`;

      const schema = {
        type: "object",
        properties: {
          epics: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                description: { type: "string" }
              },
              required: ["name", "description"],
              additionalProperties: false
            }
          },
          tasks: {
            type: "array",
            items: {
              type: "object",
              properties: {
                title: { type: "string" },
                description: { type: "string" },
                epicName: { type: "string" }
              },
              required: ["title", "description", "epicName"],
              additionalProperties: false
            }
          }
        },
        required: ["epics", "tasks"],
        additionalProperties: false
      };

      const scoping = await aiService.structuredChatCompletion(systemPrompt, userPrompt, schema);

      if (scoping) {
        await activityService.log({
          projectId,
          action: 'AI_SCOPING_GENERATED',
          entity: 'project',
          details: { epicCount: scoping.epics.length, taskCount: scoping.tasks.length }
        });

        for (const epicData of scoping.epics) {
          const epic = await prisma.epic.create({
            data: {
              projectId,
              name: epicData.name,
              description: epicData.description,
            }
          });
          
          await syncToVectorStore(projectId, `Epic ${epic.name}: ${epic.description}`, {
            type: 'epic',
            id: epic.id,
          });

          const epicTasks = scoping.tasks.filter((t: any) => t.epicName === epicData.name);
          for (const taskData of epicTasks) {
            const task = await prisma.task.create({
              data: {
                projectId,
                epicId: epic.id,
                title: taskData.title,
                description: taskData.description,
              }
            });

            await syncToVectorStore(projectId, `Tarea ${task.title}: ${task.description}`, {
              type: 'task',
              id: task.id,
            });
          }
        }
      }
    } catch (error) {
      console.error('Failed to generate AI scoping:', error);
    }
  },

  async getProjectDetails(id: string) {
    return prisma.project.findUnique({
      where: { id },
      include: {
        epics: { include: { tasks: true } },
        sprints: true,
      }
    });
  },

  async getAllProjects() {
    return prisma.project.findMany({
      orderBy: { createdAt: 'desc' },
    });
  },

  async createSprint(projectId: string, data: { name: string; startDate: Date; endDate: Date }) {
    const sprint = await prisma.sprint.create({
      data: { ...data, projectId }
    });

    await activityService.log({
      projectId,
      action: 'SPRINT_CREATED',
      entity: 'sprint',
      entityId: sprint.id,
      details: { name: sprint.name }
    });

    return sprint;
  },

  async createEpic(projectId: string, data: { name: string; description?: string }) {
    const epic = await prisma.epic.create({
      data: { ...data, projectId }
    });

    await activityService.log({
      projectId,
      action: 'EPIC_CREATED',
      entity: 'epic',
      entityId: epic.id,
      details: { name: epic.name }
    });
    
    await syncToVectorStore(projectId, `Epic ${epic.name}: ${epic.description || ''}`, {
      type: 'epic',
      id: epic.id,
    });

    return epic;
  },

  async createTask(projectId: string, data: { title: string; description?: string; epicId?: string; status?: string }) {
    const task = await prisma.task.create({
      data: { ...data, projectId }
    });

    await activityService.log({
      projectId,
      action: 'TASK_CREATED',
      entity: 'task',
      entityId: task.id,
      details: { title: task.title }
    });

    await syncToVectorStore(projectId, `Tarea ${task.title}: ${task.description || ''}`, {
      type: 'task',
      id: task.id,
    });

    return task;
  },

  async updateTaskStatus(taskId: string, status: string) {
    const task = await prisma.task.update({
      where: { id: taskId },
      data: { status }
    });

    await activityService.log({
      projectId: task.projectId,
      action: 'TASK_STATUS_UPDATED',
      entity: 'task',
      entityId: task.id,
      details: { title: task.title, newStatus: status }
    });

    return task;
  },

  async refineBacklog(projectId: string) {
    const project = await this.getProjectDetails(projectId);
    if (!project) throw new Error('Project not found');

    const tasks = project.epics.flatMap(e => e.tasks);
    const systemPrompt = "Eres un Scrum Master experto en refinamiento de backlog.";
    const userPrompt = `Analiza estas tareas y sugiere 3 mejoras de prioridad o claridad: ${JSON.stringify(tasks.map(t => t.title))}`;

    const schema = {
      type: "object",
      properties: {
        suggestion: { type: "string" },
        impact_level: { type: "string", enum: ["high", "medium", "low"] },
        actions: {
          type: "array",
          items: { type: "string" }
        }
      },
      required: ["suggestion", "impact_level", "actions"],
      additionalProperties: false
    };

    const refinement = await aiService.structuredChatCompletion(systemPrompt, userPrompt, schema);

    await activityService.log({
      projectId,
      action: 'BACKLOG_REFINED',
      entity: 'project',
      details: { impact: refinement.impact_level }
    });

    return refinement;
  }
};
