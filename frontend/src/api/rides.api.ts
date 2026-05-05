import api from './axios';
import type { ApiEnvelope, CabType, Estimate, LocationPoint, Ride } from '../types';

export async function getEstimate(params: {
  pickupLat: number;
  pickupLng: number;
  dropoffLat: number;
  dropoffLng: number;
  cabType: CabType;
}): Promise<Estimate> {
  const res = await api.get<ApiEnvelope<Estimate>>('/rides/estimate', { params });
  return res.data.data;
}

export async function createRide(payload: {
  pickupAddress: string;
  pickupLat: number;
  pickupLng: number;
  dropoffAddress: string;
  dropoffLat: number;
  dropoffLng: number;
  cabType: CabType;
  estimatedDistance: number;
  estimatedDuration: number;
  baseFare: number;
  distanceFare: number;
  surgeFactor: number;
  totalFare: number;
}): Promise<Ride> {
  const res = await api.post<ApiEnvelope<Ride>>('/rides', payload);
  return res.data.data;
}

export async function acceptRide(rideId: string): Promise<Ride> {
  const res = await api.post<ApiEnvelope<Ride>>(`/rides/${rideId}/accept`);
  return res.data.data;
}

export async function updateRideStatus(rideId: string, status: Ride['status'], actualDistance?: number): Promise<Ride> {
  const res = await api.patch<ApiEnvelope<Ride>>(`/rides/${rideId}/status`, { status, actualDistance });
  return res.data.data;
}

export async function cancelRide(rideId: string, reason: string): Promise<Ride> {
  const res = await api.patch<ApiEnvelope<Ride>>(`/rides/${rideId}/cancel`, { reason });
  return res.data.data;
}

export async function getRideHistory(): Promise<{ rides: Ride[]; total: number; page: number; pages: number }> {
  const res = await api.get<ApiEnvelope<{ rides: Ride[]; total: number; page: number; pages: number }>>('/rides/history');
  return res.data.data;
}

export async function rateRide(rideId: string, score: number, comment?: string): Promise<void> {
  await api.post(`/rides/${rideId}/rate`, { score, comment });
}

export function toRidePayloadLocation(prefix: 'pickup' | 'dropoff', location: LocationPoint): Record<string, string | number> {
  return {
    [`${prefix}Address`]: location.address,
    [`${prefix}Lat`]: location.lat,
    [`${prefix}Lng`]: location.lng,
  };
}
