import { z } from 'zod';

export const geocodeQuerySchema = z.object({
  address: z.string().min(2),
});

export const reverseGeocodeQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
});

export const directionsQuerySchema = z.object({
  originLat: z.coerce.number().min(-90).max(90),
  originLng: z.coerce.number().min(-180).max(180),
  destinationLat: z.coerce.number().min(-90).max(90),
  destinationLng: z.coerce.number().min(-180).max(180),
});

export const autocompleteQuerySchema = z.object({
  input: z.string().min(2),
  sessionToken: z.string().min(8),
});
