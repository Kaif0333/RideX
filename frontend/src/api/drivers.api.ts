import api from './axios';
import type { ApiEnvelope, DriverProfile, EarningsSummary } from '../types';

export async function getDriverProfile(): Promise<DriverProfile> {
  const res = await api.get<ApiEnvelope<DriverProfile>>('/drivers/me');
  return res.data.data;
}

export async function setDriverStatus(payload: { isOnline: boolean; lat?: number; lng?: number }): Promise<DriverProfile> {
  const res = await api.patch<ApiEnvelope<DriverProfile>>('/drivers/status', payload);
  return res.data.data;
}

export async function getDriverEarnings(period: 'day' | 'week' | 'month'): Promise<EarningsSummary> {
  const res = await api.get<ApiEnvelope<EarningsSummary>>('/drivers/earnings', { params: { period } });
  return res.data.data;
}
