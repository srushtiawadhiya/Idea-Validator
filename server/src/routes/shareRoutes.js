import { Router } from 'express';
import { getSharedValidation } from '../controllers/validationController.js';

const router = Router();

router.get('/:slug', getSharedValidation);

export default router;
