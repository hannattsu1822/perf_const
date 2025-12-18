import { Router } from 'express';
import { login, refresh, me, logout } from '../controllers/authController';
import { register } from '../controllers/userController';
import { authenticate } from '../middlewares/auth';
import { loginLimiter } from '../config/security';

const router = Router();

router.post('/register', register);  // NOVA ROTA
router.post('/login', loginLimiter, login);
router.post('/refresh', refresh);
router.get('/me', authenticate, me);
router.post('/logout', authenticate, logout);

export { router as authRoutes };
