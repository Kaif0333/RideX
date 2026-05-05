import api from './axios';
import type { ApiEnvelope, CabType, User, UserRole } from '../types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  name: string;
  phone: string;
  role: Exclude<UserRole, 'ADMIN'>;
  licenseNumber?: string;
  vehicleMake?: string;
  vehicleModel?: string;
  vehiclePlate?: string;
  vehicleYear?: number;
  cabType?: CabType;
  vehicleColor?: string;
}

export interface AuthResult {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export async function login(payload: LoginPayload): Promise<AuthResult> {
  const res = await api.post<ApiEnvelope<AuthResult>>('/auth/login', payload);
  return res.data.data;
}

export async function register(payload: RegisterPayload): Promise<AuthResult> {
  const res = await api.post<ApiEnvelope<AuthResult>>('/auth/register', payload);
  return res.data.data;
}

export async function me(): Promise<User> {
  const res = await api.get<ApiEnvelope<User>>('/auth/me');
  return res.data.data;
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout');
}
