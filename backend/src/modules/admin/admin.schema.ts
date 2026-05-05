import { z } from 'zod';

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const driverIdParamsSchema = z.object({
  driverId: z.string().min(1),
});

export const userIdParamsSchema = z.object({
  userId: z.string().min(1),
});

export const approveDriverSchema = z.object({
  isApproved: z.boolean(),
});
