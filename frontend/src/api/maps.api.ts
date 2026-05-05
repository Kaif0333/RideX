import api from './axios';
import type { ApiEnvelope, LocationPoint } from '../types';

export interface Prediction {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
}

export async function autocomplete(input: string, sessionToken: string): Promise<Prediction[]> {
  const res = await api.get<ApiEnvelope<Prediction[]>>('/maps/autocomplete', { params: { input, sessionToken } });
  return res.data.data;
}

export async function geocode(address: string): Promise<LocationPoint> {
  const res = await api.get<ApiEnvelope<LocationPoint>>('/maps/geocode', { params: { address } });
  return res.data.data;
}

export async function reverseGeocode(lat: number, lng: number): Promise<{ address: string }> {
  const res = await api.get<ApiEnvelope<{ address: string }>>('/maps/reverse-geocode', { params: { lat, lng } });
  return res.data.data;
}
