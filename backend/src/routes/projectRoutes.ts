import { Router } from 'express';
import { projectController } from '../controllers/projectController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// Protect all project routes
router.use(authMiddleware);

router.post('/', projectController.createProject);
router.get('/', projectController.getProjects);
router.get('/:id', projectController.getProjectDetails);
router.post('/:id/chat', projectController.chatWithProject);
router.post('/:projectId/sprints', projectController.createSprint);
router.post('/:projectId/epics', projectController.createEpic);
router.post('/:projectId/tasks', projectController.createTask);
router.post('/:projectId/refine', projectController.refineBacklog);
router.patch('/tasks/:taskId', projectController.updateTaskStatus);
router.get('/:id/report', projectController.generateProjectReport);
router.get('/:id/activity', projectController.getProjectActivity);

export default router;
