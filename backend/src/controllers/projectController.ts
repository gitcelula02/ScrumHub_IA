import { Response } from 'express';
import { prisma } from '../config/db.js';
import { AuthRequest } from '../middleware/auth.js';

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    + '-' + Date.now();
}

export const projectController = {
  async create(req: AuthRequest, res: Response) {
    try {
      const { name, description } = req.body;
      const userId = req.userId!;

      const project = await prisma.project.create({
        data: {
          name,
          description: description ?? null,
          slug: slugify(name),
          createdByUserId: userId,
        }
      });

      // _id alias for frontend compatibility
      res.status(201).json({ ...project, _id: project.id });
    } catch (error: any) {
      console.error('[ProjectController] Create failed:', error.message);
      if (error.code === 'P2002') {
        return res.status(409).json({ error: 'A project with that name already exists.' });
      }
      res.status(500).json({ error: 'Failed to create project.' });
    }
  },

  async list(req: AuthRequest, res: Response) {
    try {
      const userId = req.userId!;
      const projects = await prisma.project.findMany({
        where: { createdByUserId: userId },
        orderBy: { createdAt: 'desc' }
      });
      res.json(projects.map((p: any) => ({ ...p, _id: p.id })));
    } catch (error: any) {
      console.error('[ProjectController] List failed:', error.message);
      res.status(500).json({ error: 'Failed to fetch projects.' });
    }
  },

  async getById(req: AuthRequest, res: Response) {
    try {
      const project = await prisma.project.findFirst({
        where: {
          id: req.params.id as string,
          createdByUserId: req.userId
        },
        include: {
          epics: { include: { tasks: true } }
        }
      });

      if (!project) {
        return res.status(404).json({ error: 'Project not found.' });
      }

      res.json({ ...project, _id: project.id });
    } catch (error: any) {
      console.error('[ProjectController] GetById failed:', error.message);
      res.status(500).json({ error: 'Failed to fetch project.' });
    }
  },

  async update(req: AuthRequest, res: Response) {
    try {
      const { name, description, status } = req.body;
      const project = await prisma.project.updateMany({
        where: { id: req.params.id as string, createdByUserId: req.userId },
        data: { name, description, status }
      });

      if (project.count === 0) {
        return res.status(404).json({ error: 'Project not found or access denied.' });
      }

      const updated = await prisma.project.findUnique({ where: { id: req.params.id as string } });
      res.json({ ...updated, _id: updated!.id });
    } catch (error: any) {
      console.error('[ProjectController] Update failed:', error.message);
      res.status(500).json({ error: 'Failed to update project.' });
    }
  },

  async remove(req: AuthRequest, res: Response) {
    try {
      const deleted = await prisma.project.deleteMany({
        where: { id: req.params.id as string, createdByUserId: req.userId }
      });

      if (deleted.count === 0) {
        return res.status(404).json({ error: 'Project not found or access denied.' });
      }

      res.json({ message: 'Project deleted successfully.' });
    } catch (error: any) {
      console.error('[ProjectController] Delete failed:', error.message);
      res.status(500).json({ error: 'Failed to delete project.' });
    }
  }
};
