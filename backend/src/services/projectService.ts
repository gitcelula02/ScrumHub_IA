import { prisma } from '../config/db.js';
import { aiService } from './ai.js';
import { activityService } from './activityService.js';

// ── Helpers ─────────────────────────────────────────────────────────────────

function sanitize(text: string) {
  return text
    .replace(/<[^>]*>?/gm, '')
    .replace(/[{}\[\]()<>]/g, '')
    .substring(0, 2000);
}

// ── Project Service ──────────────────────────────────────────────────────────

export const projectService = {
  async createProject(data: {
    name: string;
    description?: string;
    slug: string;
    userId: number;
    generateAI?: boolean;
  }) {
    const { name, description, slug, userId, generateAI = false } = data;

    const project = await prisma.project.create({
      data: { name, description, slug, createdByUserId: userId },
    });

    await activityService.log({
      projectId: project.id,
      userId,
      action: 'PROJECT_CREATED',
      entity: 'project',
      details: { name, hasDescription: !!description, generateAI }
    });

    if (generateAI && description) {
      // Fire-and-forget: don't block the response
      this.generateAIScoping(project.id, description).catch(console.error);
    }

    return project;
  },

  async generateAIScoping(projectId: string, description: string) {
    try {
      const sanitizedDescription = sanitize(description);

      const systemPrompt = 'Eres un Senior Product Owner experto en metodologías ágiles.';
      const userPrompt = `Analiza esta descripción y genera 3-5 Epics y 2-3 User Stories por Epic.
Descripción: ${sanitizedDescription}`;

      const schema = {
        type: 'object',
        properties: {
          epics: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                description: { type: 'string' }
              },
              required: ['name', 'description'],
              additionalProperties: false
            }
          },
          tasks: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                description: { type: 'string' },
                epicName: { type: 'string' }
              },
              required: ['title', 'description', 'epicName'],
              additionalProperties: false
            }
          }
        },
        required: ['epics', 'tasks'],
        additionalProperties: false
      };

      const scoping = await aiService.structuredChatCompletion(systemPrompt, userPrompt, schema);

      if (!scoping?.epics) return;

      for (const epicData of scoping.epics) {
        const epic = await prisma.epic.create({
          data: {
            projectId,
            title: epicData.name,   // schema uses 'title' not 'name'
            description: epicData.description,
          }
        });

        const epicTasks = (scoping.tasks as any[]).filter((t) => t.epicName === epicData.name);
        for (const [idx, taskData] of epicTasks.entries()) {
          await prisma.task.create({
            data: {
              projectId,
              epicId: epic.id,
              title: taskData.title,
              description: taskData.description,
              type: 'story',
              statusId: 'todo',
              priority: 'medium',
              index: idx,
              createdByUserId: 0,  // system-generated
            }
          });
        }
      }

      await activityService.log({
        projectId,
        action: 'AI_SCOPING_GENERATED',
        entity: 'project',
        details: { epicCount: scoping.epics.length, taskCount: scoping.tasks.length }
      });
    } catch (error) {
      console.error('[ProjectService] AI scoping failed:', error);
    }
  },

  async getProjectDetails(id: string) {
    return prisma.project.findUnique({
      where: { id },
      include: {
        epics: { include: { tasks: true } },
      }
    });
  },

  async getAllProjects(userId: number) {
    return prisma.project.findMany({
      where: { createdByUserId: userId },
      orderBy: { createdAt: 'desc' },
    });
  },

  async createEpic(projectId: string, data: { title: string; description?: string }) {
    const epic = await prisma.epic.create({
      data: { ...data, projectId }
    });

    await activityService.log({
      projectId,
      action: 'EPIC_CREATED',
      entity: 'epic',
      entityId: epic.id,
      details: { title: epic.title }
    });

    return epic;
  },

  async createTask(
    projectId: string,
    userId: number,
    data: {
      title: string;
      description?: string;
      epicId?: string;
      statusId?: string;
      priority?: string;
      type?: string;
    }
  ) {
    // Get next index for the column
    const lastTask = await prisma.task.findFirst({
      where: { projectId, statusId: data.statusId ?? 'todo' },
      orderBy: { index: 'desc' }
    });

    const task = await prisma.task.create({
      data: {
        projectId,
        title: data.title,
        description: data.description,
        epicId: data.epicId,
        statusId: data.statusId ?? 'todo',
        priority: data.priority ?? 'medium',
        type: data.type ?? 'task',
        index: (lastTask?.index ?? -1) + 1,
        createdByUserId: userId,
      }
    });

    await activityService.log({
      projectId,
      userId,
      action: 'TASK_CREATED',
      entity: 'task',
      entityId: task.id,
      details: { title: task.title }
    });

    return task;
  },

  async updateTaskStatus(taskId: string, statusId: string, index: number) {
    const task = await prisma.task.update({
      where: { id: taskId },
      data: { statusId, index }
    });

    await activityService.log({
      projectId: task.projectId,
      action: 'TASK_STATUS_UPDATED',
      entity: 'task',
      entityId: task.id,
      details: { title: task.title, newStatus: statusId }
    });

    return task;
  },

  async refineBacklog(projectId: string) {
    const project = await this.getProjectDetails(projectId);
    if (!project) throw new Error('Project not found');

    const tasks = project.epics.flatMap(e => e.tasks);
    const systemPrompt = 'Eres un Scrum Master experto en refinamiento de backlog.';
    const userPrompt = `Analiza estas tareas y sugiere 3 mejoras: ${JSON.stringify(tasks.map(t => t.title))}`;

    const schema = {
      type: 'object',
      properties: {
        suggestion: { type: 'string' },
        impact_level: { type: 'string', enum: ['high', 'medium', 'low'] },
        actions: { type: 'array', items: { type: 'string' } }
      },
      required: ['suggestion', 'impact_level', 'actions'],
      additionalProperties: false
    };

    return aiService.structuredChatCompletion(systemPrompt, userPrompt, schema);
  }
};
