import jwt, { type JwtPayload, type Secret, type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

export interface AccessTokenPayload extends JwtPayload {
  userId: string;
  role: string;
}

export interface RefreshTokenPayload extends JwtPayload {
  userId: string;
}

function sign(payload: object, secret: Secret, expiresIn: string): string {
  const options: SignOptions = { expiresIn: expiresIn as NonNullable<SignOptions['expiresIn']> };
  return jwt.sign(payload, secret, options);
}

export function generateAccessToken(payload: Pick<AccessTokenPayload, 'userId' | 'role'>): string {
  return sign(payload, env.JWT_SECRET, env.JWT_EXPIRES_IN);
}

export function generateRefreshToken(payload: Pick<RefreshTokenPayload, 'userId'>): string {
  return sign(payload, env.JWT_REFRESH_SECRET, env.JWT_REFRESH_EXPIRES_IN);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.JWT_SECRET) as AccessTokenPayload;
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshTokenPayload;
}
