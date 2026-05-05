import winston from 'winston';
import { env } from '../config/env';

const formats = [
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  env.NODE_ENV === 'production' ? winston.format.json() : winston.format.simple(),
];

export const logger = winston.createLogger({
  level: env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(...formats),
  transports: [new winston.transports.Console()],
});
