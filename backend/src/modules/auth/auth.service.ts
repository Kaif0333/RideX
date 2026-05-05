import bcrypt from 'bcryptjs';
import type { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import type { LoginInput, RegisterInput } from './auth.schema';

const userSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  avatarUrl: true,
  rating: true,
  isVerified: true,
  driverProfile: {
    select: {
      id: true,
      isOnline: true,
      isApproved: true,
      cabType: true,
      vehicleMake: true,
      vehicleModel: true,
      vehiclePlate: true,
      vehicleColor: true,
    },
  },
} satisfies Prisma.UserSelect;

export class AuthService {
  async register(input: RegisterInput) {
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email: input.email }, { phone: input.phone }] },
      select: { id: true },
    });
    if (existing) {
      throw new AppError('Email or phone already registered', 409, 'AUTH_DUPLICATE');
    }

    const passwordHash = await bcrypt.hash(input.password, 12);
    const data: Prisma.UserCreateInput = {
      name: input.name,
      email: input.email,
      phone: input.phone,
      passwordHash,
      role: input.role,
    };

    if (input.role === 'DRIVER') {
      if (
        !input.licenseNumber ||
        !input.vehicleMake ||
        !input.vehicleModel ||
        !input.vehiclePlate ||
        !input.vehicleYear ||
        !input.vehicleColor
      ) {
        throw new AppError('Driver vehicle details are required', 400, 'DRIVER_DETAILS_REQUIRED');
      }

      data.driverProfile = {
        create: {
          licenseNumber: input.licenseNumber,
          vehicleMake: input.vehicleMake,
          vehicleModel: input.vehicleModel,
          vehiclePlate: input.vehiclePlate,
          vehicleYear: input.vehicleYear,
          cabType: input.cabType,
          vehicleColor: input.vehicleColor,
        },
      };
    }

    const user = await prisma.user.create({ data, select: userSelect });
    const tokens = await this.rotateTokens(user.id, user.role);
    return { user, ...tokens };
  }

  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
      include: { driverProfile: true },
    });
    if (!user) {
      throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
    }

    const isValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isValid) {
      throw new AppError('Invalid credentials', 401, 'INVALID_CREDENTIALS');
    }

    const tokens = await this.rotateTokens(user.id, user.role);
    const safeUser = await prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: userSelect });
    return { user: safeUser, ...tokens };
  }

  async refresh(token: string) {
    const payload = verifyRefreshToken(token);
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, role: true, refreshToken: true },
    });
    if (!user?.refreshToken) {
      throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN');
    }

    const isValid = await bcrypt.compare(token, user.refreshToken);
    if (!isValid) {
      throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN');
    }

    return this.rotateTokens(user.id, user.role);
  }

  async logout(userId: string): Promise<void> {
    await prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    });
  }

  private async rotateTokens(userId: string, role: string) {
    const accessToken = generateAccessToken({ userId, role });
    const refreshToken = generateRefreshToken({ userId });
    await prisma.user.update({
      where: { id: userId },
      data: { refreshToken: await bcrypt.hash(refreshToken, 10) },
    });
    return { accessToken, refreshToken };
  }
}
