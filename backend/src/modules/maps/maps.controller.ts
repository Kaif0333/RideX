import type { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { autocompleteQuerySchema, directionsQuerySchema, geocodeQuerySchema, reverseGeocodeQuerySchema } from './maps.schema';
import { MapsService } from './maps.service';

const service = new MapsService();

export const geocode = asyncHandler(async (req: Request, res: Response) => {
  const { address } = geocodeQuerySchema.parse(req.query);
  const result = await service.geocode(address);
  res.json({ success: true, data: result });
});

export const reverseGeocode = asyncHandler(async (req: Request, res: Response) => {
  const { lat, lng } = reverseGeocodeQuerySchema.parse(req.query);
  const result = await service.reverseGeocode(lat, lng);
  res.json({ success: true, data: result });
});

export const directions = asyncHandler(async (req: Request, res: Response) => {
  const input = directionsQuerySchema.parse(req.query);
  const result = await service.getDirections(
    { lat: input.originLat, lng: input.originLng },
    { lat: input.destinationLat, lng: input.destinationLng },
  );
  res.json({ success: true, data: result });
});

export const autocomplete = asyncHandler(async (req: Request, res: Response) => {
  const { input, sessionToken } = autocompleteQuerySchema.parse(req.query);
  const result = await service.autocomplete(input, sessionToken);
  res.json({ success: true, data: result });
});
