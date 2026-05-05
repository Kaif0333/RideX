import type { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import { Server, type Socket } from 'socket.io';
import { prisma } from '../config/database';
import { env } from '../config/env';
import { redis } from '../config/redis';
import { logger } from '../utils/logger';
import { setupDriverHandlers } from './handlers/driverHandlers';
import { setupLocationHandlers } from './handlers/locationHandlers';
import { setupRideHandlers } from './handlers/rideHandlers';

let io: Server | undefined;

interface SocketTokenPayload {
  userId: string;
  role: string;
}

export function initializeSocket(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    cors: {
      origin: env.FRONTEND_URL,
      credentials: true,
    },
    pingTimeout: 60000,
  });

  io.use(async (socket, next) => {
    try {
      const authToken = socket.handshake.auth.token;
      const headerToken = socket.handshake.headers.authorization?.split(' ')[1];
      const token = typeof authToken === 'string' ? authToken : headerToken;
      if (!token) return next(new Error('Authentication required'));

      const payload = jwt.verify(token, env.JWT_SECRET) as SocketTokenPayload;
      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, role: true, driverProfile: { select: { id: true } } },
      });
      if (!user) return next(new Error('User not found'));

      socket.data.userId = user.id;
      socket.data.role = user.role;
      socket.data.driverProfileId = user.driverProfile?.id;
      return next();
    } catch {
      return next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    void handleConnection(socket);
  });

  return io;
}

async function handleConnection(socket: Socket): Promise<void> {
  const userId = socket.data.userId as string;
  const role = socket.data.role as string;
  const driverProfileId = socket.data.driverProfileId as string | undefined;

  logger.info(`Socket connected: ${userId} (${role})`);

  if (role === 'RIDER') {
    socket.join(`rider:${userId}`);
  } else if (role === 'DRIVER' && driverProfileId) {
    socket.join(`driver:${driverProfileId}`);
    await redis.set(`driver:socket:${driverProfileId}`, socket.id, 'EX', 86400);
  }

  const server = getSocketIO();
  setupRideHandlers(server, socket);
  setupDriverHandlers(server, socket);
  setupLocationHandlers(server, socket);

  socket.on('disconnect', () => {
    void handleDisconnect(socket);
  });
}

async function handleDisconnect(socket: Socket): Promise<void> {
  const userId = socket.data.userId as string | undefined;
  const role = socket.data.role as string | undefined;
  const driverProfileId = socket.data.driverProfileId as string | undefined;
  logger.info(`Socket disconnected: ${userId ?? 'unknown'}`);

  if (role === 'DRIVER' && driverProfileId) {
    await redis.del(`driver:socket:${driverProfileId}`);
  }
}

export function getSocketIO(): Server {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
}
