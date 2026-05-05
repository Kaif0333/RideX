import type { UserRole } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        id: string;
        role: UserRole;
        name: string;
        email: string;
        phone?: string;
        avatarUrl: string | null;
        rating: number;
        driverProfile?: {
          id: string;
          isOnline: boolean;
          isApproved: boolean;
        } | null;
      };
    }
  }
}

export {};
