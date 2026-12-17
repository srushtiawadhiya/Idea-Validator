import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { register, login, logout, me ,updateProfile,changePassword } from '../controllers/authController.js';
import {
  validateBody, registerSchema, loginSchema, updateProfileSchema, changePasswordSchema,
} from '../utils/validation.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Slows down credential-stuffing / brute-force attempts without affecting normal use.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'RATE_LIMITED', message: 'Too many attempts. Please try again later.' },
});

router.post('/register', authLimiter, validateBody(registerSchema), register);
router.post('/login', authLimiter, validateBody(loginSchema), login);
router.post('/logout', logout);
router.get('/me', requireAuth, me);
router.patch('/profile', requireAuth, validateBody(updateProfileSchema), updateProfile);
router.patch('/password', requireAuth, validateBody(changePasswordSchema), changePassword);

export default router;
