import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { login, logout, me, refresh, register } from './auth.controller';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, me);

export default router;
