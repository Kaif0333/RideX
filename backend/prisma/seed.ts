import bcrypt from 'bcryptjs';
import { CabType, PrismaClient, UserRole } from '@prisma/client';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const passwordHash = await bcrypt.hash('Password123', 12);

  await prisma.user.upsert({
    where: { email: 'admin@ridex.local' },
    update: {},
    create: {
      name: 'RideX Admin',
      email: 'admin@ridex.local',
      phone: '+15550000001',
      passwordHash,
      role: UserRole.ADMIN,
      isVerified: true,
    },
  });

  await prisma.user.upsert({
    where: { email: 'rider@ridex.local' },
    update: {},
    create: {
      name: 'Riley Rider',
      email: 'rider@ridex.local',
      phone: '+15550000002',
      passwordHash,
      role: UserRole.RIDER,
      isVerified: true,
    },
  });

  await prisma.user.upsert({
    where: { email: 'driver@ridex.local' },
    update: {
      driverProfile: {
        upsert: {
          update: { isApproved: true, cabType: CabType.COMFORT },
          create: {
            licenseNumber: 'RIDEX-SEED-LIC-1',
            vehicleMake: 'Toyota',
            vehicleModel: 'Camry',
            vehiclePlate: 'RIDEX-101',
            vehicleYear: 2022,
            vehicleColor: 'Black',
            cabType: CabType.COMFORT,
            isApproved: true,
          },
        },
      },
    },
    create: {
      name: 'Drew Driver',
      email: 'driver@ridex.local',
      phone: '+15550000003',
      passwordHash,
      role: UserRole.DRIVER,
      isVerified: true,
      driverProfile: {
        create: {
          licenseNumber: 'RIDEX-SEED-LIC-1',
          vehicleMake: 'Toyota',
          vehicleModel: 'Camry',
          vehiclePlate: 'RIDEX-101',
          vehicleYear: 2022,
          vehicleColor: 'Black',
          cabType: CabType.COMFORT,
          isApproved: true,
        },
      },
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
