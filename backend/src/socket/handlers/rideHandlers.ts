import { RideStatus } from '@prisma/client';
import { z } from 'zod';
import type { Server, Socket } from 'socket.io';
import { RidesService } from '../../modules/rides/rides.service';
import { EVENTS } from '../events';

const statusPayloadSchema = z.object({
  rideId: z.string().min(1),
  status: z.enum([RideStatus.DRIVER_ARRIVED, RideStatus.IN_PROGRESS, RideStatus.COMPLETED]),
  actualDistance: z.number().positive().optional(),
});

const rejectPayloadSchema = z.object({
  rideId: z.string().min(1),
});

export function setupRideHandlers(_io: Server, socket: Socket): void {
  socket.on(EVENTS.RIDE_STATUS_UPDATED, (payload: unknown) => {
    void handleStatus(socket, payload);
  });

  socket.on(EVENTS.RIDE_REJECTED, (payload: unknown) => {
    const parsed = rejectPayloadSchema.safeParse(payload);
    if (!parsed.success) {
      socket.emit(EVENTS.ERROR, { message: 'Invalid ride rejection payload' });
    }
  });
}

async function handleStatus(socket: Socket, payload: unknown): Promise<void> {
  const parsed = statusPayloadSchema.safeParse(payload);
  if (!parsed.success) {
    socket.emit(EVENTS.ERROR, { message: 'Invalid ride status payload' });
    return;
  }

  const driverProfileId = socket.data.driverProfileId as string | undefined;
  if (!driverProfileId) {
    socket.emit(EVENTS.ERROR, { message: 'Driver profile required' });
    return;
  }

  try {
    await new RidesService().updateRideStatus(parsed.data.rideId, driverProfileId, parsed.data);
  } catch (error) {
    socket.emit(EVENTS.ERROR, { message: error instanceof Error ? error.message : 'Ride status update failed' });
  }
}
