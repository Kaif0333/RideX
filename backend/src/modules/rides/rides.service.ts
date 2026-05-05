import { CabType, RideStatus, UserRole, type Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { calculateFare, getSurgeFactor } from '../../utils/pricing';
import { getSocketIO } from '../../socket/socket';
import { EVENTS } from '../../socket/events';
import { MapsService } from '../maps/maps.service';
import type { CreateRideInput, EstimateInput, UpdateRideStatusInput } from './rides.schema';

const activeRideStatuses: RideStatus[] = [RideStatus.PENDING, RideStatus.ACCEPTED, RideStatus.DRIVER_ARRIVED, RideStatus.IN_PROGRESS];

const rideInclude = {
  rider: { select: { id: true, name: true, phone: true, avatarUrl: true, rating: true } },
  driver: {
    include: {
      user: { select: { id: true, name: true, phone: true, avatarUrl: true, rating: true } },
    },
  },
  payment: true,
  ratings: true,
} satisfies Prisma.RideInclude;

export class RidesService {
  async getEstimate(input: EstimateInput) {
    const directions = await new MapsService().getDirections(
      { lat: input.pickupLat, lng: input.pickupLng },
      { lat: input.dropoffLat, lng: input.dropoffLng },
    );
    const surgeFactor = await getSurgeFactor(input.pickupLat, input.pickupLng);
    const fare = calculateFare({
      distanceKm: directions.distanceKm,
      durationMin: directions.durationMin,
      cabType: input.cabType,
      surgeFactor,
    });
    return { ...directions, ...fare };
  }

  async createRide(riderId: string, input: CreateRideInput) {
    const existingActive = await prisma.ride.findFirst({
      where: { riderId, status: { in: activeRideStatuses } },
      select: { id: true },
    });
    if (existingActive) {
      throw new AppError('You already have an active ride', 409, 'ACTIVE_RIDE_EXISTS');
    }

    const ride = await prisma.ride.create({
      data: { riderId, ...input, status: RideStatus.PENDING },
      include: rideInclude,
    });

    await this.notifyNearbyDrivers(ride);
    return ride;
  }

  async getRide(rideId: string, userId: string, role: UserRole) {
    const ride = await prisma.ride.findUnique({ where: { id: rideId }, include: rideInclude });
    if (!ride) throw new AppError('Ride not found', 404, 'RIDE_NOT_FOUND');
    if (role === UserRole.ADMIN) return ride;
    if (role === UserRole.RIDER && ride.riderId === userId) return ride;
    if (role === UserRole.DRIVER && ride.driver?.userId === userId) return ride;
    throw new AppError('Unauthorized ride access', 403, 'RIDE_FORBIDDEN');
  }

  async acceptRide(rideId: string, driverProfileId: string) {
    const driver = await prisma.driverProfile.findUnique({
      where: { id: driverProfileId },
      include: { user: { select: { id: true, name: true, phone: true, avatarUrl: true, rating: true } } },
    });
    if (!driver) throw new AppError('Driver profile not found', 404, 'DRIVER_PROFILE_NOT_FOUND');
    if (!driver.isApproved || !driver.isOnline) {
      throw new AppError('Driver must be approved and online to accept rides', 403, 'DRIVER_NOT_AVAILABLE');
    }

    const activeDriverRide = await prisma.ride.findFirst({
      where: { driverId: driverProfileId, status: { in: [RideStatus.ACCEPTED, RideStatus.DRIVER_ARRIVED, RideStatus.IN_PROGRESS] } },
      select: { id: true },
    });
    if (activeDriverRide) {
      throw new AppError('Driver already has an active ride', 409, 'DRIVER_ACTIVE_RIDE_EXISTS');
    }

    const result = await prisma.$transaction(async (tx) => {
      const updateResult = await tx.ride.updateMany({
        where: { id: rideId, status: RideStatus.PENDING, driverId: null, cabType: driver.cabType },
        data: { driverId: driverProfileId, status: RideStatus.ACCEPTED, acceptedAt: new Date() },
      });
      if (updateResult.count !== 1) {
        throw new AppError('Ride no longer available', 409, 'RIDE_UNAVAILABLE');
      }

      return tx.ride.findUniqueOrThrow({
        where: { id: rideId },
        include: rideInclude,
      });
    });

    const io = getSocketIO();
    io.to(`rider:${result.riderId}`).emit(EVENTS.RIDE_ACCEPTED, {
      ride: result,
      driver: {
        id: driver.id,
        name: driver.user.name,
        phone: driver.user.phone,
        avatarUrl: driver.user.avatarUrl,
        rating: driver.user.rating,
        vehicleMake: driver.vehicleMake,
        vehicleModel: driver.vehicleModel,
        vehiclePlate: driver.vehiclePlate,
        vehicleColor: driver.vehicleColor,
        currentLat: driver.currentLat,
        currentLng: driver.currentLng,
      },
    });

    return result;
  }

  async updateRideStatus(rideId: string, driverProfileId: string, input: UpdateRideStatusInput) {
    const ride = await prisma.ride.findUnique({ where: { id: rideId }, include: rideInclude });
    if (!ride) throw new AppError('Ride not found', 404, 'RIDE_NOT_FOUND');
    if (ride.driverId !== driverProfileId) throw new AppError('Unauthorized', 403, 'RIDE_FORBIDDEN');

    this.assertValidTransition(ride.status, input.status);

    const data: Prisma.RideUpdateInput = { status: input.status };
    if (input.status === RideStatus.DRIVER_ARRIVED) data.arrivedAt = new Date();
    if (input.status === RideStatus.IN_PROGRESS) data.startedAt = new Date();
    if (input.status === RideStatus.COMPLETED) {
      const actualDuration = ride.startedAt ? Math.max(1, Math.ceil((Date.now() - ride.startedAt.getTime()) / 60000)) : ride.estimatedDuration;
      data.completedAt = new Date();
      data.actualDuration = actualDuration;
      data.actualDistance = input.actualDistance ?? ride.estimatedDistance;
      data.actualFare = ride.totalFare;
    }

    const updatedRide = await prisma.ride.update({
      where: { id: rideId },
      data,
      include: rideInclude,
    });

    const io = getSocketIO();
    io.to(`rider:${ride.riderId}`).emit(EVENTS.RIDE_STATUS_UPDATED, { status: input.status, ride: updatedRide });
    io.to(`driver:${driverProfileId}`).emit(EVENTS.RIDE_STATUS_UPDATED, { status: input.status, ride: updatedRide });

    if (input.status === RideStatus.COMPLETED) {
      const { PaymentsService } = await import('../payments/payments.service');
      const payment = await new PaymentsService().createPaymentIntent(ride.id, ride.riderId);
      io.to(`rider:${ride.riderId}`).emit(EVENTS.PAYMENT_REQUIRED, {
        rideId: ride.id,
        amount: ride.totalFare,
        clientSecret: payment.clientSecret,
      });
    }

    return updatedRide;
  }

  async cancelRide(rideId: string, actorUserId: string, role: UserRole, reason?: string) {
    const ride = await prisma.ride.findUnique({ where: { id: rideId }, include: { driver: true } });
    if (!ride) throw new AppError('Ride not found', 404, 'RIDE_NOT_FOUND');
    const cancellableStatuses: RideStatus[] = [RideStatus.PENDING, RideStatus.ACCEPTED, RideStatus.DRIVER_ARRIVED];
    if (!cancellableStatuses.includes(ride.status)) {
      throw new AppError('Cannot cancel ride in current status', 400, 'RIDE_NOT_CANCELLABLE');
    }

    const isRider = role === UserRole.RIDER && ride.riderId === actorUserId;
    const isDriver = role === UserRole.DRIVER && ride.driver?.userId === actorUserId;
    const isAdmin = role === UserRole.ADMIN;
    if (!isRider && !isDriver && !isAdmin) {
      throw new AppError('Unauthorized', 403, 'RIDE_FORBIDDEN');
    }

    const data: Prisma.RideUpdateInput = {
      status: RideStatus.CANCELLED,
      cancelledAt: new Date(),
    };
    if (reason !== undefined) data.cancelReason = reason;

    const updatedRide = await prisma.ride.update({
      where: { id: rideId },
      data,
      include: rideInclude,
    });

    const io = getSocketIO();
    io.to(`rider:${ride.riderId}`).emit(EVENTS.RIDE_CANCELLED, { rideId, reason });
    if (ride.driverId) {
      io.to(`driver:${ride.driverId}`).emit(EVENTS.RIDE_CANCELLED, { rideId, reason });
    }
    return updatedRide;
  }

  async getRideHistory(userId: string, role: UserRole, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const where: Prisma.RideWhereInput =
      role === UserRole.RIDER ? { riderId: userId } : role === UserRole.DRIVER ? { driver: { userId } } : {};

    const [rides, total] = await Promise.all([
      prisma.ride.findMany({
        where,
        skip,
        take: limit,
        orderBy: { requestedAt: 'desc' },
        include: rideInclude,
      }),
      prisma.ride.count({ where }),
    ]);

    return { rides, total, page, pages: Math.ceil(total / limit) };
  }

  async rateRide(rideId: string, raterId: string, score: number, comment?: string) {
    const ride = await prisma.ride.findUnique({
      where: { id: rideId },
      include: { rider: true, driver: { include: { user: true } } },
    });
    if (!ride) throw new AppError('Ride not found', 404, 'RIDE_NOT_FOUND');
    if (ride.status !== RideStatus.COMPLETED) throw new AppError('Only completed rides can be rated', 400, 'RIDE_NOT_COMPLETED');
    if (!ride.driver) throw new AppError('Ride has no driver to rate', 400, 'RIDE_DRIVER_MISSING');

    const rateeId =
      raterId === ride.riderId ? ride.driver.userId : raterId === ride.driver.userId ? ride.riderId : undefined;
    if (!rateeId) throw new AppError('Unauthorized', 403, 'RIDE_FORBIDDEN');

    return prisma.$transaction(async (tx) => {
      const updateData: Prisma.RatingUpdateInput = { score };
      if (comment !== undefined) updateData.comment = comment;
      const createData: Prisma.RatingUncheckedCreateInput = { rideId, raterId, rateeId, score };
      if (comment !== undefined) createData.comment = comment;

      const rating = await tx.rating.upsert({
        where: { rideId_raterId: { rideId, raterId } },
        update: updateData,
        create: createData,
      });

      const aggregate = await tx.rating.aggregate({
        where: { rateeId },
        _avg: { score: true },
        _count: { score: true },
      });
      await tx.user.update({
        where: { id: rateeId },
        data: {
          rating: Number((aggregate._avg.score ?? 5).toFixed(2)),
          totalRatings: aggregate._count.score,
        },
      });

      return rating;
    });
  }

  private async notifyNearbyDrivers(ride: Prisma.RideGetPayload<{ include: typeof rideInclude }>): Promise<void> {
    const drivers = await prisma.driverProfile.findMany({
      where: { isOnline: true, isApproved: true, cabType: ride.cabType },
      select: { id: true },
    });

    const io = getSocketIO();
    for (const driver of drivers) {
      io.to(`driver:${driver.id}`).emit(EVENTS.RIDE_REQUEST, {
        rideId: ride.id,
        pickup: { address: ride.pickupAddress, lat: ride.pickupLat, lng: ride.pickupLng },
        dropoff: { address: ride.dropoffAddress, lat: ride.dropoffLat, lng: ride.dropoffLng },
        rider: ride.rider,
        totalFare: ride.totalFare,
        estimatedDistance: ride.estimatedDistance,
        estimatedDuration: ride.estimatedDuration,
      });
    }

    setTimeout(() => {
      void this.cancelPendingRideForTimeout(ride.id, ride.riderId);
    }, 120000);
  }

  private async cancelPendingRideForTimeout(rideId: string, riderId: string): Promise<void> {
    const current = await prisma.ride.findUnique({ where: { id: rideId }, select: { status: true } });
    if (current?.status !== RideStatus.PENDING) return;
    await prisma.ride.update({
      where: { id: rideId },
      data: { status: RideStatus.CANCELLED, cancelledAt: new Date(), cancelReason: 'No drivers available' },
    });
    getSocketIO().to(`rider:${riderId}`).emit(EVENTS.RIDE_CANCELLED, { rideId, reason: 'No drivers available' });
  }

  private assertValidTransition(current: RideStatus, next: RideStatus): void {
    const allowed: Record<RideStatus, RideStatus[]> = {
      PENDING: [],
      ACCEPTED: [RideStatus.DRIVER_ARRIVED],
      DRIVER_ARRIVED: [RideStatus.IN_PROGRESS],
      IN_PROGRESS: [RideStatus.COMPLETED],
      COMPLETED: [],
      CANCELLED: [],
    };
    if (!allowed[current].includes(next)) {
      throw new AppError(`Cannot transition ride from ${current} to ${next}`, 400, 'INVALID_RIDE_TRANSITION');
    }
  }
}
