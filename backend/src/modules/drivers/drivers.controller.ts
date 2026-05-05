import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { driverStatusSchema, earningsQuerySchema, updateDriverProfileSchema } from './drivers.schema';
import { DriversService } from './drivers.service';

const service = new DriversService();

export const getMyDriverProfile = asyncHandler(async (req: Request, res: Response) => {
  const profile = await service.getMyProfile(req.user!.userId);
  res.json({ success: true, data: profile });
});

export const updateMyDriverProfile = asyncHandler(async (req: Request, res: Response) => {
  const input = updateDriverProfileSchema.parse(req.body);
  const profile = await service.updateMyProfile(req.user!.userId, input);
  res.json({ success: true, data: profile });
});

export const updateDriverStatus = asyncHandler(async (req: Request, res: Response) => {
  const input = driverStatusSchema.parse(req.body);
  const profile = await service.updateStatus(req.user!.userId, input);
  res.json({ success: true, data: profile });
});

export const getDriverEarnings = asyncHandler(async (req: Request, res: Response) => {
  const { period } = earningsQuerySchema.parse(req.query);
  const earnings = await service.getEarnings(req.user!.userId, period);
  res.json({ success: true, data: earnings });
});
