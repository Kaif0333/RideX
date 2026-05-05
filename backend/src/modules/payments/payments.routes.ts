import { Router } from 'express';
import { authenticate } from '../../middleware/auth';
import { createPaymentIntent, getPaymentForRide, webhook } from './payments.controller';

const router = Router();

router.post('/webhook', webhook);
router.post('/rides/:rideId/intent', authenticate, createPaymentIntent);
router.get('/rides/:rideId', authenticate, getPaymentForRide);

export default router;
