import { createServer } from 'http';
import app from './app';
import { connectDatabase } from './config/database';
import { env } from './config/env';
import { connectRedis, redis } from './config/redis';
import { initializeSocket } from './socket/socket';
import { logger } from './utils/logger';

async function bootstrap(): Promise<void> {
  await connectDatabase();
  await connectRedis();

  const httpServer = createServer(app);
  initializeSocket(httpServer);

  httpServer.listen(env.PORT, () => {
    logger.info(`RideX API running on port ${env.PORT} in ${env.NODE_ENV} mode`);
  });

  process.on('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
  process.on('SIGINT', () => {
    void shutdown('SIGINT');
  });
}

async function shutdown(signal: string): Promise<void> {
  logger.info(`Received ${signal}; shutting down`);
  await redis.quit();
  process.exit(0);
}

process.on('unhandledRejection', (reason: unknown) => {
  logger.error('Unhandled rejection', reason);
  process.exit(1);
});

process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught exception', error);
  process.exit(1);
});

void bootstrap();
