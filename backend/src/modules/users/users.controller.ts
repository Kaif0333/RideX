import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { updateProfileSchema } from './users.schema';
import { UsersService } from './users.service';

const service = new UsersService();

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  const profile = await service.getProfile(req.user!.userId);
  res.json({ success: true, data: profile });
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const input = updateProfileSchema.parse(req.body);
  const profile = await service.updateProfile(req.user!.userId, input);
  res.json({ success: true, data: profile });
});
