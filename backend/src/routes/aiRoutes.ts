import { Router } from 'express';
import { aiController } from '../controllers/aiController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware as any);

router.post('/chat', aiController.chat);
router.post('/suggest-tasks', aiController.suggestTasks);
router.post('/suggest-epics', aiController.suggestEpics);

export default router;
