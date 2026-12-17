import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  createValidation,
  listValidations,
  getValidation,
  deleteValidation,
  toggleShare,
} from '../controllers/validationController.js';
import { validateBody, createValidationSchema } from '../utils/validation.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// AI analyses are expensive (4 agent calls + synthesis + several searches each).
// Cap how many a single user can kick off per window to control cost/abuse.
const analysisLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 15,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.user?.id || req.ip,
  message: { error: 'RATE_LIMITED', message: 'Analysis limit reached for this hour. Try again later.' },
});

router.use(requireAuth);

router.post('/', analysisLimiter, validateBody(createValidationSchema), createValidation);
router.get('/', listValidations);
router.get('/:id', getValidation);
router.delete('/:id', deleteValidation);
router.post('/:id/share', toggleShare);

export default router;
