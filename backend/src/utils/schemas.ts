import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    username: z.string().min(3, 'Username must be at least 3 characters')
  })
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required')
  })
});

export const projectSchema = z.object({
  body: z.object({
    name: z.string().min(3, 'Project name must be at least 3 characters'),
    description: z.string().optional()
  })
});

export const taskSchema = z.object({
  body: z.object({
    title: z.string().min(3, 'Task title must be at least 3 characters'),
    description: z.string().optional(),
    projectId: z.string().min(1, 'Project ID is required'),
    statusId: z.enum(['todo', 'in-progress', 'done']).default('todo'),
    priority: z.enum(['low', 'medium', 'high']).default('medium')
  })
});

export const updateTaskStatusSchema = z.object({
  body: z.object({
    statusId: z.enum(['todo', 'in-progress', 'done']),
    index: z.number().int().min(0)
  })
});
