import { Router } from 'express';
import { taskController } from '../controllers/taskController.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { taskSchema, updateTaskStatusSchema } from '../utils/schemas.js';

const router = Router();

router.use(authMiddleware as any);

router.get('/project/:projectId', taskController.listByProject);
router.post('/', validate(taskSchema), taskController.create);
router.patch('/:id/status', validate(updateTaskStatusSchema), taskController.updateStatus);
router.delete('/:id', taskController.remove);

export default router;
