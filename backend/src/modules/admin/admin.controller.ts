import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { AdminService } from './admin.service';
import { approveDriverSchema, driverIdParamsSchema, listQuerySchema, userIdParamsSchema } from './admin.schema';

const service = new AdminService();

export const getStats = asyncHandler(async (_req: Request, res: Response) => {
  const stats = await service.getStats();
  res.json({ success: true, data: stats });
});

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit } = listQuerySchema.parse(req.query);
  const users = await service.listUsers(page, limit);
  res.json({ success: true, data: users });
});

export const listRides = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit } = listQuerySchema.parse(req.query);
  const rides = await service.listRides(page, limit);
  res.json({ success: true, data: rides });
});

export const approveDriver = asyncHandler(async (req: Request, res: Response) => {
  const { driverId } = driverIdParamsSchema.parse(req.params);
  const { isApproved } = approveDriverSchema.parse(req.body);
  const driver = await service.approveDriver(driverId, isApproved);
  res.json({ success: true, data: driver });
});

export const setUserVerified = asyncHandler(async (req: Request, res: Response) => {
  const { userId } = userIdParamsSchema.parse(req.params);
  const { isApproved: isVerified } = approveDriverSchema.parse(req.body);
  const user = await service.setUserVerified(userId, isVerified);
  res.json({ success: true, data: user });
});
