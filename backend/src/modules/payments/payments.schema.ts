import { z } from 'zod';

export const paymentRideParamsSchema = z.object({
  rideId: z.string().min(1),
});
