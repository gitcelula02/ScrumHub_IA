import { Router } from 'express';
import { projectController } from '../controllers/projectController.js';
import { authMiddleware } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { projectSchema } from '../utils/schemas.js';

const router = Router();

router.use(authMiddleware as any);

router.get('/', projectController.list);
router.post('/', validate(projectSchema), projectController.create);
router.get('/:id', projectController.getById);
router.patch('/:id', projectController.update);
router.delete('/:id', projectController.remove);

export default router;
