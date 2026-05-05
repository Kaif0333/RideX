import type { Server, Socket } from 'socket.io';
import { prisma } from '../../config/database';
import { redis } from '../../config/redis';
import { EVENTS } from '../events';

export function setupDriverHandlers(_io: Server, socket: Socket): void {
  socket.on(EVENTS.DRIVER_ONLINE, () => {
    void setOnline(socket, true);
  });

  socket.on(EVENTS.DRIVER_OFFLINE, () => {
    void setOnline(socket, false);
  });
}

async function setOnline(socket: Socket, isOnline: boolean): Promise<void> {
  const driverProfileId = socket.data.driverProfileId as string | undefined;
  if (!driverProfileId) return;

  const profile = await prisma.driverProfile.findUnique({ where: { id: driverProfileId } });
  if (!profile) return;

  if (isOnline && !profile.isApproved) {
    socket.emit(EVENTS.ERROR, { message: 'Driver profile is not approved yet' });
    return;
  }

  await prisma.driverProfile.update({
    where: { id: driverProfileId },
    data: { isOnline },
  });

  if (isOnline) {
    await redis.set(`driver:online:${profile.cabType}:${driverProfileId}`, driverProfileId, 'EX', 120);
  } else {
    await redis.del(`driver:online:${profile.cabType}:${driverProfileId}`, `driver:location:${driverProfileId}`);
  }
}
