import api from './axios';
import type { ApiEnvelope, Payment } from '../types';

export async function createPaymentIntent(rideId: string): Promise<{ clientSecret: string; payment: Payment }> {
  const res = await api.post<ApiEnvelope<{ clientSecret: string; payment: Payment }>>(`/payments/rides/${rideId}/intent`);
  return res.data.data;
}

export async function getPaymentForRide(rideId: string): Promise<Payment> {
  const res = await api.get<ApiEnvelope<Payment>>(`/payments/rides/${rideId}`);
  return res.data.data;
}
