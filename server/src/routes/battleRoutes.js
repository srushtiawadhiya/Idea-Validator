import { Router } from 'express';
import { startBattle, listBattles, getBattle } from '../controllers/battleController.js';
import { validateBody, createBattleSchema } from '../utils/validation.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.post('/', validateBody(createBattleSchema), startBattle);
router.get('/', listBattles);
router.get('/:id', getBattle);

export default router;
