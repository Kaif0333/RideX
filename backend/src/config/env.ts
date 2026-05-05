import dotenv from 'dotenv';
import { cleanEnv, port, str, url } from 'envalid';

dotenv.config({ path: '../.env' });
dotenv.config();

export const validateEnv = () =>
  cleanEnv(process.env, {
    NODE_ENV: str({ choices: ['development', 'production', 'test'], default: 'development' }),
    PORT: port({ default: 5000 }),
    API_URL: url({ default: 'http://localhost:5000' }),
    FRONTEND_URL: url({ default: 'http://localhost:5173' }),
    DATABASE_URL: str(),
    REDIS_URL: str(),
    JWT_SECRET: str(),
    JWT_EXPIRES_IN: str({ default: '15m' }),
    JWT_REFRESH_SECRET: str(),
    JWT_REFRESH_EXPIRES_IN: str({ default: '7d' }),
    STRIPE_SECRET_KEY: str(),
    STRIPE_WEBHOOK_SECRET: str(),
    GOOGLE_MAPS_API_KEY: str(),
    CLOUDINARY_CLOUD_NAME: str(),
    CLOUDINARY_API_KEY: str(),
    CLOUDINARY_API_SECRET: str(),
  });

export const env = validateEnv();
export type Env = typeof env;
