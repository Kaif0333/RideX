import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { AppError } from '../../utils/AppError';
import { paymentRideParamsSchema } from './payments.schema';
import { PaymentsService } from './payments.service';

const service = new PaymentsService();

export const createPaymentIntent = asyncHandler(async (req: Request, res: Response) => {
  const { rideId } = paymentRideParamsSchema.parse(req.params);
  const result = await service.createPaymentIntent(rideId, req.user!.userId);
  res.json({ success: true, data: result });
});

export const getPaymentForRide = asyncHandler(async (req: Request, res: Response) => {
  const { rideId } = paymentRideParamsSchema.parse(req.params);
  const result = await service.getPaymentForRide(rideId, req.user!.userId);
  res.json({ success: true, data: result });
});

export const webhook = asyncHandler(async (req: Request, res: Response) => {
  const signature = req.headers['stripe-signature'];
  if (typeof signature !== 'string') {
    throw new AppError('Missing Stripe signature', 400, 'MISSING_STRIPE_SIGNATURE');
  }
  const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from(JSON.stringify(req.body));
  const result = await service.handleWebhook(rawBody, signature);
  res.json(result);
});
