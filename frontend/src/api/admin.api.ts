import api from './axios';
import type { ApiEnvelope, DriverProfile, Ride, User } from '../types';

export interface AdminStats {
  totalRides: number;
  totalUsers: number;
  activeDrivers: number;
  totalRevenue: number;
  recentRides: Ride[];
}

export async function getAdminStats(): Promise<AdminStats> {
  const res = await api.get<ApiEnvelope<AdminStats>>('/admin/stats');
  return res.data.data;
}

export async function listAdminUsers(): Promise<{ users: User[]; total: number; page: number; pages: number }> {
  const res = await api.get<ApiEnvelope<{ users: User[]; total: number; page: number; pages: number }>>('/admin/users');
  return res.data.data;
}

export async function listAdminRides(): Promise<{ rides: Ride[]; total: number; page: number; pages: number }> {
  const res = await api.get<ApiEnvelope<{ rides: Ride[]; total: number; page: number; pages: number }>>('/admin/rides');
  return res.data.data;
}

export async function approveDriver(driverId: string, isApproved: boolean): Promise<DriverProfile> {
  const res = await api.patch<ApiEnvelope<DriverProfile>>(`/admin/drivers/${driverId}/approval`, { isApproved });
  return res.data.data;
}
