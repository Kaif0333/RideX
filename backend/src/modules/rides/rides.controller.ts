import type { Request, Response } from 'express';
import { UserRole } from '@prisma/client';
import { asyncHandler } from '../../utils/asyncHandler';
import { AppError } from '../../utils/AppError';
import {
  cancelRideSchema,
  createRideSchema,
  estimateQuerySchema,
  historyQuerySchema,
  ratingSchema,
  rideIdParamsSchema,
  updateRideStatusSchema,
} from './rides.schema';
import { RidesService } from './rides.service';

const service = new RidesService();

function driverProfileId(req: Request): string {
  const id = req.user?.driverProfile?.id;
  if (!id) throw new AppError('Driver profile required', 403, 'DRIVER_PROFILE_REQUIRED');
  return id;
}

export const getEstimate = asyncHandler(async (req: Request, res: Response) => {
  const input = estimateQuerySchema.parse(req.query);
  const result = await service.getEstimate(input);
  res.json({ success: true, data: result });
});

export const createRide = asyncHandler(async (req: Request, res: Response) => {
  const input = createRideSchema.parse(req.body);
  const ride = await service.createRide(req.user!.userId, input);
  res.status(201).json({ success: true, data: ride });
});

export const getRide = asyncHandler(async (req: Request, res: Response) => {
  const { rideId } = rideIdParamsSchema.parse(req.params);
  const ride = await service.getRide(rideId, req.user!.userId, req.user!.role);
  res.json({ success: true, data: ride });
});

export const acceptRide = asyncHandler(async (req: Request, res: Response) => {
  const { rideId } = rideIdParamsSchema.parse(req.params);
  const ride = await service.acceptRide(rideId, driverProfileId(req));
  res.json({ success: true, data: ride });
});

export const updateRideStatus = asyncHandler(async (req: Request, res: Response) => {
  const { rideId } = rideIdParamsSchema.parse(req.params);
  const input = updateRideStatusSchema.parse(req.body);
  const ride = await service.updateRideStatus(rideId, driverProfileId(req), input);
  res.json({ success: true, data: ride });
});

export const cancelRide = asyncHandler(async (req: Request, res: Response) => {
  const { rideId } = rideIdParamsSchema.parse(req.params);
  const { reason } = cancelRideSchema.parse(req.body);
  const ride = await service.cancelRide(rideId, req.user!.userId, req.user!.role, reason);
  res.json({ success: true, data: ride });
});

export const getRideHistory = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit } = historyQuerySchema.parse(req.query);
  const role = req.user!.role;
  const result = await service.getRideHistory(req.user!.userId, role, page, limit);
  res.json({ success: true, data: result });
});

export const rateRide = asyncHandler(async (req: Request, res: Response) => {
  const { rideId } = rideIdParamsSchema.parse(req.params);
  const { score, comment } = ratingSchema.parse(req.body);
  const role = req.user!.role;
  if (role !== UserRole.RIDER && role !== UserRole.DRIVER) {
    throw new AppError('Only ride participants can rate', 403, 'RATING_FORBIDDEN');
  }
  const rating = await service.rateRide(rideId, req.user!.userId, score, comment);
  res.status(201).json({ success: true, data: rating });
});
