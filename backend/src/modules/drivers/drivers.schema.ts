import { CabType } from '@prisma/client';
import { z } from 'zod';

export const driverStatusSchema = z.object({
  isOnline: z.boolean(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
});

export const updateDriverProfileSchema = z.object({
  licenseNumber: z.string().min(4).max(40).optional(),
  vehicleMake: z.string().min(2).max(40).optional(),
  vehicleModel: z.string().min(1).max(40).optional(),
  vehiclePlate: z.string().min(2).max(20).optional(),
  vehicleYear: z.coerce.number().int().min(1990).max(new Date().getFullYear() + 1).optional(),
  cabType: z.nativeEnum(CabType).optional(),
  vehicleColor: z.string().min(2).max(30).optional(),
});

export const earningsQuerySchema = z.object({
  period: z.enum(['day', 'week', 'month']).default('week'),
});

export type DriverStatusInput = z.infer<typeof driverStatusSchema>;
export type UpdateDriverProfileInput = z.infer<typeof updateDriverProfileSchema>;
