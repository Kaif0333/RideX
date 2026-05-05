import { z } from 'zod';
import type { Server, Socket } from 'socket.io';
import { RideStatus } from '@prisma/client';
import { prisma } from '../../config/database';
import { redis } from '../../config/redis';
import { EVENTS } from '../events';
import { logger } from '../../utils/logger';

const driverLocationSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  heading: z.number().min(0).max(360).optional(),
});

export function setupLocationHandlers(io: Server, socket: Socket): void {
  socket.on(EVENTS.DRIVER_LOCATION, (payload: unknown) => {
    void handleDriverLocation(io, socket, payload);
  });
}

async function handleDriverLocation(io: Server, socket: Socket, payload: unknown): Promise<void> {
  const parsed = driverLocationSchema.safeParse(payload);
  if (!parsed.success) {
    socket.emit(EVENTS.ERROR, { message: 'Invalid driver location payload' });
    return;
  }

  const driverProfileId = socket.data.driverProfileId as string | undefined;
  if (!driverProfileId) return;

  const location = parsed.data;
  await redis.set(
    `driver:location:${driverProfileId}`,
    JSON.stringify({ ...location, timestamp: Date.now() }),
    'EX',
    30,
  );

  const updateCount = await redis.incr(`driver:loc:count:${driverProfileId}`);
  await redis.expire(`driver:loc:count:${driverProfileId}`, 3600);
  if (updateCount % 10 === 0) {
    await prisma.driverProfile.update({
      where: { id: driverProfileId },
      data: { currentLat: location.lat, currentLng: location.lng, lastLocationAt: new Date() },
    });
  }

  const activeRide = await prisma.ride.findFirst({
    where: {
      driverId: driverProfileId,
      status: { in: [RideStatus.ACCEPTED, RideStatus.DRIVER_ARRIVED, RideStatus.IN_PROGRESS] },
    },
    select: { riderId: true, id: true },
  });

  if (activeRide) {
    io.to(`rider:${activeRide.riderId}`).emit(EVENTS.DRIVER_LOCATION, {
      rideId: activeRide.id,
      ...location,
    });
  }

  logger.debug(`Location update from driver ${driverProfileId}`);
}
