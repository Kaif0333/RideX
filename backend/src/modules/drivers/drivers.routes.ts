import { UserRole } from '@prisma/client';
import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireRole } from '../../middleware/role';
import { getDriverEarnings, getMyDriverProfile, updateDriverStatus, updateMyDriverProfile } from './drivers.controller';

const router = Router();

router.use(authenticate, requireRole(UserRole.DRIVER));
router.get('/me', getMyDriverProfile);
router.patch('/me', updateMyDriverProfile);
router.patch('/status', updateDriverStatus);
router.get('/earnings', getDriverEarnings);

export default router;
