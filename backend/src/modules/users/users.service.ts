import { prisma } from '../../config/database';
import type { Prisma } from '@prisma/client';
import type { UpdateProfileInput } from './users.schema';

const profileSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  avatarUrl: true,
  rating: true,
  totalRatings: true,
  isVerified: true,
  driverProfile: true,
};

export class UsersService {
  async getProfile(userId: string) {
    return prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: profileSelect,
    });
  }

  async updateProfile(userId: string, input: UpdateProfileInput) {
    const data: Prisma.UserUpdateInput = {};
    if (input.name !== undefined) data.name = input.name;
    if (input.phone !== undefined) data.phone = input.phone;
    if (input.avatarUrl !== undefined) data.avatarUrl = input.avatarUrl;

    return prisma.user.update({
      where: { id: userId },
      data,
      select: profileSelect,
    });
  }
}
