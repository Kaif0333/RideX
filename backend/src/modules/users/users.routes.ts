import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { getProfile, updateProfile } from './users.controller';

const router = Router();

router.get('/me', authenticate, getProfile);
router.patch('/me', authenticate, updateProfile);

export default router;
