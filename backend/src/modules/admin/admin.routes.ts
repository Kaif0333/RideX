import { UserRole } from '@prisma/client';
import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireRole } from '../../middleware/role';
import { approveDriver, getStats, listRides, listUsers, setUserVerified } from './admin.controller';

const router = Router();

router.use(authenticate, requireRole(UserRole.ADMIN));
router.get('/stats', getStats);
router.get('/users', listUsers);
router.patch('/users/:userId/verified', setUserVerified);
router.get('/rides', listRides);
router.patch('/drivers/:driverId/approval', approveDriver);

export default router;
