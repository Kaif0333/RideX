import { CabType, RideStatus } from '@prisma/client';
import { z } from 'zod';

export const estimateQuerySchema = z.object({
  pickupLat: z.coerce.number().min(-90).max(90),
  pickupLng: z.coerce.number().min(-180).max(180),
  dropoffLat: z.coerce.number().min(-90).max(90),
  dropoffLng: z.coerce.number().min(-180).max(180),
  cabType: z.nativeEnum(CabType),
});

export const createRideSchema = z.object({
  pickupAddress: z.string().min(2),
  pickupLat: z.coerce.number().min(-90).max(90),
  pickupLng: z.coerce.number().min(-180).max(180),
  dropoffAddress: z.string().min(2),
  dropoffLat: z.coerce.number().min(-90).max(90),
  dropoffLng: z.coerce.number().min(-180).max(180),
  cabType: z.nativeEnum(CabType),
  estimatedDistance: z.coerce.number().positive(),
  estimatedDuration: z.coerce.number().int().positive(),
  baseFare: z.coerce.number().nonnegative(),
  distanceFare: z.coerce.number().nonnegative(),
  surgeFactor: z.coerce.number().min(1),
  totalFare: z.coerce.number().positive(),
});

export const rideIdParamsSchema = z.object({
  rideId: z.string().min(1),
});

export const cancelRideSchema = z.object({
  reason: z.string().min(2).max(200).optional(),
});

export const updateRideStatusSchema = z.object({
  status: z.enum([RideStatus.DRIVER_ARRIVED, RideStatus.IN_PROGRESS, RideStatus.COMPLETED]),
  actualDistance: z.coerce.number().positive().optional(),
});

export const historyQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const ratingSchema = z.object({
  score: z.coerce.number().int().min(1).max(5),
  comment: z.string().max(500).optional(),
});

export type EstimateInput = z.infer<typeof estimateQuerySchema>;
export type CreateRideInput = z.infer<typeof createRideSchema>;
export type UpdateRideStatusInput = z.infer<typeof updateRideStatusSchema>;
