import { UserRole } from '@prisma/client';
import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { requireRole } from '../../middleware/role';
import {
  acceptRide,
  cancelRide,
  createRide,
  getEstimate,
  getRide,
  getRideHistory,
  rateRide,
  updateRideStatus,
} from './rides.controller';

const router = Router();

router.use(authenticate);
router.get('/estimate', requireRole(UserRole.RIDER), getEstimate);
router.post('/', requireRole(UserRole.RIDER), createRide);
router.get('/history', getRideHistory);
router.get('/:rideId', getRide);
router.post('/:rideId/accept', requireRole(UserRole.DRIVER), acceptRide);
router.patch('/:rideId/status', requireRole(UserRole.DRIVER), updateRideStatus);
router.patch('/:rideId/cancel', cancelRide);
router.post('/:rideId/rate', rateRide);

export default router;
