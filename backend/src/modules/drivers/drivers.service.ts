import type { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { redis } from '../../config/redis';
import { AppError } from '../../utils/AppError';
import { PaymentsService } from '../payments/payments.service';
import type { DriverStatusInput, UpdateDriverProfileInput } from './drivers.schema';

export class DriversService {
  async getMyProfile(userId: string) {
    const profile = await prisma.driverProfile.findUnique({
      where: { userId },
      include: { user: { select: { id: true, name: true, email: true, phone: true, rating: true, avatarUrl: true } } },
    });
    if (!profile) {
      throw new AppError('Driver profile not found', 404, 'DRIVER_PROFILE_NOT_FOUND');
    }
    return profile;
  }

  async updateMyProfile(userId: string, input: UpdateDriverProfileInput) {
    const profile = await this.getMyProfile(userId);
    const data: Prisma.DriverProfileUpdateInput = {};
    if (input.licenseNumber !== undefined) data.licenseNumber = input.licenseNumber;
    if (input.vehicleMake !== undefined) data.vehicleMake = input.vehicleMake;
    if (input.vehicleModel !== undefined) data.vehicleModel = input.vehicleModel;
    if (input.vehiclePlate !== undefined) data.vehiclePlate = input.vehiclePlate;
    if (input.vehicleYear !== undefined) data.vehicleYear = input.vehicleYear;
    if (input.cabType !== undefined) data.cabType = input.cabType;
    if (input.vehicleColor !== undefined) data.vehicleColor = input.vehicleColor;

    return prisma.driverProfile.update({
      where: { id: profile.id },
      data,
      include: { user: { select: { id: true, name: true, email: true, phone: true, rating: true, avatarUrl: true } } },
    });
  }

  async updateStatus(userId: string, input: DriverStatusInput) {
    const profile = await this.getMyProfile(userId);
    if (input.isOnline && !profile.isApproved) {
      throw new AppError('Driver profile is not approved yet', 403, 'DRIVER_NOT_APPROVED');
    }

    const data: Prisma.DriverProfileUpdateInput = { isOnline: input.isOnline };
    if (input.lat !== undefined && input.lng !== undefined) {
      data.currentLat = input.lat;
      data.currentLng = input.lng;
      data.lastLocationAt = new Date();
    }

    const updated = await prisma.driverProfile.update({ where: { id: profile.id }, data });

    if (input.isOnline) {
      await redis.set(`driver:online:${updated.cabType}:${updated.id}`, updated.id, 'EX', 120);
    } else {
      await redis.del(`driver:online:${updated.cabType}:${updated.id}`, `driver:location:${updated.id}`);
    }

    return updated;
  }

  async getEarnings(userId: string, period: 'day' | 'week' | 'month') {
    const profile = await this.getMyProfile(userId);
    return new PaymentsService().getDriverEarnings(profile.id, period);
  }
}
