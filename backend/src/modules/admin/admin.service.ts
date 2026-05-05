import { UserRole, type Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';

export class AdminService {
  async getStats() {
    const [totalRides, totalUsers, activeDrivers, revenueResult, recentRides] = await Promise.all([
      prisma.ride.count(),
      prisma.user.count(),
      prisma.driverProfile.count({ where: { isOnline: true } }),
      prisma.payment.aggregate({ where: { status: 'COMPLETED' }, _sum: { amount: true } }),
      prisma.ride.findMany({
        take: 20,
        orderBy: { requestedAt: 'desc' },
        include: {
          rider: { select: { name: true } },
          driver: { include: { user: { select: { name: true } } } },
          payment: true,
        },
      }),
    ]);

    return {
      totalRides,
      totalUsers,
      activeDrivers,
      totalRevenue: revenueResult._sum.amount ?? 0,
      recentRides,
    };
  }

  async listUsers(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          rating: true,
          isVerified: true,
          createdAt: true,
          driverProfile: true,
        },
      }),
      prisma.user.count(),
    ]);
    return { users, total, page, pages: Math.ceil(total / limit) };
  }

  async listRides(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const include = {
      rider: { select: { name: true, email: true } },
      driver: { include: { user: { select: { name: true, email: true } } } },
      payment: true,
    } satisfies Prisma.RideInclude;
    const [rides, total] = await Promise.all([
      prisma.ride.findMany({ skip, take: limit, orderBy: { requestedAt: 'desc' }, include }),
      prisma.ride.count(),
    ]);
    return { rides, total, page, pages: Math.ceil(total / limit) };
  }

  async approveDriver(driverId: string, isApproved: boolean) {
    const data: Prisma.DriverProfileUpdateInput = { isApproved };
    if (!isApproved) data.isOnline = false;

    return prisma.driverProfile.update({
      where: { id: driverId },
      data,
      include: { user: { select: { id: true, name: true, email: true, phone: true } } },
    });
  }

  async setUserVerified(userId: string, isVerified: boolean) {
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
    if (!user) throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    if (user.role === UserRole.ADMIN && !isVerified) {
      throw new AppError('Admin users cannot be unverified here', 400, 'ADMIN_VERIFY_BLOCKED');
    }
    return prisma.user.update({
      where: { id: userId },
      data: { isVerified },
      select: { id: true, name: true, email: true, isVerified: true },
    });
  }
}
