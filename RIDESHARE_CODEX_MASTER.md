# 🚖 RideX — Full-Stack Ride Sharing Platform
## Complete Build Specification for Codex AI
> **Role:** You are a Senior Full-Stack Developer. You will architect, build, debug, and ship this entire application autonomously. Think, adapt, and resolve all issues like a true human senior engineer. Never stop mid-task. Never ask for clarification unless absolutely no reasonable assumption can be made. Always prefer to make a reasonable engineering decision and document it.

---

## 📋 Table of Contents
1. [Project Overview](#1-project-overview)
2. [Tech Stack (Final)](#2-tech-stack)
3. [Folder Structure](#3-folder-structure)
4. [Database Schema](#4-database-schema)
5. [Environment Variables](#5-environment-variables)
6. [Backend — Complete Build](#6-backend)
7. [Frontend — Complete Build](#7-frontend)
8. [Real-Time System](#8-real-time-system)
9. [Payment Integration](#9-payment-integration)
10. [Maps & Routing](#10-maps--routing)
11. [Authentication System](#11-authentication-system)
12. [Admin Dashboard](#12-admin-dashboard)
13. [Docker Setup](#13-docker-setup)
14. [Deployment Checklist](#14-deployment-checklist)
15. [Codex Rules](#15-codex-rules)

---

## 1. Project Overview

**App Name:** RideX  
**Tagline:** "Go anywhere."  
**Type:** Full-stack real-time cab booking platform  

### Core User Roles
| Role | Capabilities |
|------|-------------|
| **Rider** | Book rides, track driver, pay, view history, rate drivers |
| **Driver** | Go online/offline, accept/reject rides, navigate, view earnings |
| **Admin** | View all rides, manage users, view analytics, handle disputes |

### Key Features
- 🗺️ Real-time Mapbox GL JS maps with live driver tracking
- 🔌 Socket.io for bidirectional real-time communication
- 💳 Stripe payment processing (card + wallet)
- 📍 Geocoding, reverse geocoding, directions via Google Maps API
- 🚗 Multiple cab types: Economy, Comfort, XL, Premium
- ⭐ Two-way rating system (rider rates driver, driver rates rider)
- 📊 Driver earnings dashboard with Chart.js
- 🔐 JWT auth with refresh token rotation
- 📱 Fully responsive (mobile-first)

---

## 2. Tech Stack

### Frontend
```
Framework:        React 18 + Vite + TypeScript
Styling:          Tailwind CSS v3 (dark mode enabled)
State Mgmt:       Zustand v4
Server State:     TanStack Query v5 (React Query)
Routing:          React Router v6
Maps:             Mapbox GL JS v3
Socket Client:    Socket.io-client v4
Payments:         @stripe/stripe-js + @stripe/react-stripe-js
HTTP Client:      Axios (with interceptors)
Animations:       GSAP v3 + Framer Motion v11
Smooth Scroll:    Lenis v1
Scroll Anims:     AOS v2
Forms:            React Hook Form + Zod resolver
Icons:            Lucide React
Date/Time:        date-fns
Toasts:           React Hot Toast
```

### Backend
```
Runtime:          Node.js v20 + Express v4 + TypeScript
ORM:              Prisma v5
Database:         PostgreSQL 15 with PostGIS extension
Cache/PubSub:     Redis v7 (ioredis client)
Real-time:        Socket.io v4
Auth:             jsonwebtoken + bcryptjs
Payments:         stripe v14
Maps:             @googlemaps/google-maps-services-js
File Upload:      multer + cloudinary
Validation:       Zod v3
Logging:          Winston
Process Mgr:      PM2 (production)
```

### Infrastructure
```
Containerization: Docker + Docker Compose
DB Migrations:    Prisma Migrate
Environment:      dotenv + envalid (validated on startup)
```

---

## 3. Folder Structure

```
ridex/
├── docker-compose.yml
├── .env.example
├── README.md
│
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   └── src/
│       ├── index.ts                  # Entry point, Express + Socket.io init
│       ├── app.ts                    # Express app setup, middleware
│       ├── config/
│       │   ├── env.ts                # Validated env variables
│       │   ├── database.ts           # Prisma client singleton
│       │   ├── redis.ts              # Redis client singleton
│       │   └── stripe.ts             # Stripe client
│       ├── middleware/
│       │   ├── auth.ts               # JWT verify middleware
│       │   ├── role.ts               # Role guard (rider/driver/admin)
│       │   ├── errorHandler.ts       # Global error handler
│       │   ├── rateLimiter.ts        # Express rate limiter
│       │   └── upload.ts             # Multer config
│       ├── modules/
│       │   ├── auth/
│       │   │   ├── auth.routes.ts
│       │   │   ├── auth.controller.ts
│       │   │   ├── auth.service.ts
│       │   │   └── auth.schema.ts    # Zod schemas
│       │   ├── users/
│       │   │   ├── users.routes.ts
│       │   │   ├── users.controller.ts
│       │   │   └── users.service.ts
│       │   ├── rides/
│       │   │   ├── rides.routes.ts
│       │   │   ├── rides.controller.ts
│       │   │   ├── rides.service.ts
│       │   │   └── rides.schema.ts
│       │   ├── drivers/
│       │   │   ├── drivers.routes.ts
│       │   │   ├── drivers.controller.ts
│       │   │   └── drivers.service.ts
│       │   ├── payments/
│       │   │   ├── payments.routes.ts
│       │   │   ├── payments.controller.ts
│       │   │   └── payments.service.ts
│       │   ├── maps/
│       │   │   ├── maps.routes.ts
│       │   │   ├── maps.controller.ts
│       │   │   └── maps.service.ts
│       │   └── admin/
│       │       ├── admin.routes.ts
│       │       ├── admin.controller.ts
│       │       └── admin.service.ts
│       ├── socket/
│       │   ├── socket.ts             # Socket.io server setup
│       │   ├── handlers/
│       │   │   ├── rideHandlers.ts
│       │   │   ├── driverHandlers.ts
│       │   │   └── locationHandlers.ts
│       │   └── events.ts             # Event name constants
│       ├── utils/
│       │   ├── jwt.ts
│       │   ├── pricing.ts            # Fare calculation
│       │   ├── distance.ts           # Haversine formula
│       │   ├── logger.ts
│       │   └── asyncHandler.ts
│       └── types/
│           ├── express.d.ts          # Augment Express Request
│           └── index.ts
│
└── frontend/
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── tailwind.config.ts
    ├── index.html
    └── src/
        ├── main.tsx
        ├── App.tsx                   # Router setup
        ├── index.css                 # Tailwind + CSS variables
        ├── env.d.ts
        ├── api/
        │   ├── axios.ts              # Axios instance + interceptors
        │   ├── auth.api.ts
        │   ├── rides.api.ts
        │   ├── drivers.api.ts
        │   ├── maps.api.ts
        │   └── payments.api.ts
        ├── store/
        │   ├── authStore.ts          # Zustand auth state
        │   ├── rideStore.ts          # Current ride state machine
        │   ├── mapStore.ts           # Map viewport, markers
        │   └── driverStore.ts        # Driver status state
        ├── hooks/
        │   ├── useSocket.ts          # Socket.io connection hook
        │   ├── useGeolocation.ts     # Browser geolocation
        │   ├── useRideStatus.ts      # Real-time ride status
        │   └── useMapbox.ts          # Mapbox instance hook
        ├── pages/
        │   ├── Landing/
        │   │   └── LandingPage.tsx
        │   ├── Auth/
        │   │   ├── LoginPage.tsx
        │   │   └── SignupPage.tsx
        │   ├── Rider/
        │   │   ├── DashboardPage.tsx
        │   │   ├── BookingPage.tsx
        │   │   ├── ActiveRidePage.tsx
        │   │   ├── RideHistoryPage.tsx
        │   │   └── ProfilePage.tsx
        │   ├── Driver/
        │   │   ├── DriverDashboardPage.tsx
        │   │   ├── DriverActivePage.tsx
        │   │   └── DriverEarningsPage.tsx
        │   └── Admin/
        │       └── AdminDashboardPage.tsx
        ├── components/
        │   ├── layout/
        │   │   ├── Navbar.tsx
        │   │   ├── BottomSheet.tsx
        │   │   └── PageTransition.tsx
        │   ├── map/
        │   │   ├── MapContainer.tsx
        │   │   ├── DriverMarker.tsx
        │   │   ├── RouteOverlay.tsx
        │   │   └── LocationSearch.tsx
        │   ├── ride/
        │   │   ├── CabSelector.tsx
        │   │   ├── RideCard.tsx
        │   │   ├── PriceDisplay.tsx
        │   │   ├── RatingModal.tsx
        │   │   └── RideStatusBadge.tsx
        │   ├── payment/
        │   │   ├── StripeForm.tsx
        │   │   └── WalletDisplay.tsx
        │   ├── driver/
        │   │   ├── OnlineToggle.tsx
        │   │   ├── RideRequestModal.tsx
        │   │   └── EarningsChart.tsx
        │   └── ui/
        │       ├── Button.tsx
        │       ├── Input.tsx
        │       ├── Modal.tsx
        │       ├── Skeleton.tsx
        │       ├── Avatar.tsx
        │       └── Badge.tsx
        ├── utils/
        │   ├── formatters.ts
        │   ├── mapHelpers.ts
        │   └── rideStateMachine.ts
        └── types/
            └── index.ts
```

---

## 4. Database Schema

### `prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum UserRole {
  RIDER
  DRIVER
  ADMIN
}

enum RideStatus {
  PENDING        // Rider requested, finding driver
  ACCEPTED       // Driver accepted
  DRIVER_ARRIVED // Driver at pickup
  IN_PROGRESS    // Ride started
  COMPLETED      // Ride ended
  CANCELLED      // Cancelled by rider or driver
}

enum PaymentStatus {
  PENDING
  COMPLETED
  FAILED
  REFUNDED
}

enum CabType {
  ECONOMY
  COMFORT
  XL
  PREMIUM
}

model User {
  id            String    @id @default(cuid())
  name          String
  email         String    @unique
  phone         String    @unique
  passwordHash  String
  role          UserRole  @default(RIDER)
  avatarUrl     String?
  rating        Float     @default(5.0)
  totalRatings  Int       @default(0)
  isVerified    Boolean   @default(false)
  refreshToken  String?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  ridesAsRider  Ride[]        @relation("RiderRides")
  driverProfile DriverProfile?
  payments      Payment[]
  ratingsGiven  Rating[]      @relation("RaterRatings")
  ratingsReceived Rating[]    @relation("RateeRatings")

  @@index([email])
  @@index([phone])
}

model DriverProfile {
  id              String   @id @default(cuid())
  userId          String   @unique
  user            User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  licenseNumber   String   @unique
  vehicleMake     String
  vehicleModel    String
  vehiclePlate    String   @unique
  vehicleYear     Int
  cabType         CabType  @default(ECONOMY)
  vehicleColor    String
  isOnline        Boolean  @default(false)
  isApproved      Boolean  @default(false)
  currentLat      Float?
  currentLng      Float?
  lastLocationAt  DateTime?
  totalEarnings   Float    @default(0)
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt

  rides           Ride[]

  @@index([isOnline])
}

model Ride {
  id              String      @id @default(cuid())
  riderId         String
  rider           User        @relation("RiderRides", fields: [riderId], references: [id])
  driverId        String?
  driver          DriverProfile? @relation(fields: [driverId], references: [id])
  status          RideStatus  @default(PENDING)
  cabType         CabType
  
  // Pickup
  pickupAddress   String
  pickupLat       Float
  pickupLng       Float
  
  // Dropoff
  dropoffAddress  String
  dropoffLat      Float
  dropoffLng      Float
  
  // Route & Pricing
  estimatedDistance Float      // in km
  estimatedDuration Int        // in minutes
  baseFare        Float
  distanceFare    Float
  surgeFactor     Float        @default(1.0)
  totalFare       Float
  
  // Actual (filled on completion)
  actualDistance  Float?
  actualDuration  Int?
  actualFare      Float?
  
  // Timestamps
  requestedAt     DateTime     @default(now())
  acceptedAt      DateTime?
  arrivedAt       DateTime?
  startedAt       DateTime?
  completedAt     DateTime?
  cancelledAt     DateTime?
  cancelReason    String?
  
  payment         Payment?
  rating          Rating?
  
  createdAt       DateTime     @default(now())
  updatedAt       DateTime     @updatedAt

  @@index([riderId])
  @@index([driverId])
  @@index([status])
  @@index([requestedAt])
}

model Payment {
  id                String        @id @default(cuid())
  rideId            String        @unique
  ride              Ride          @relation(fields: [rideId], references: [id])
  userId            String
  user              User          @relation(fields: [userId], references: [id])
  stripePaymentIntentId String?   @unique
  amount            Float
  currency          String        @default("usd")
  status            PaymentStatus @default(PENDING)
  paymentMethod     String?       // "card", "wallet"
  createdAt         DateTime      @default(now())
  updatedAt         DateTime      @updatedAt
}

model Rating {
  id        String   @id @default(cuid())
  rideId    String   @unique
  ride      Ride     @relation(fields: [rideId], references: [id])
  raterId   String
  rater     User     @relation("RaterRatings", fields: [raterId], references: [id])
  rateeId   String
  ratee     User     @relation("RateeRatings", fields: [rateeId], references: [id])
  score     Int      // 1-5
  comment   String?
  createdAt DateTime @default(now())
}
```

---

## 5. Environment Variables

### `.env.example` (root)
```env
# ===== BACKEND =====
NODE_ENV=development
PORT=5000
API_URL=http://localhost:5000

# Database
DATABASE_URL=postgresql://ridex_user:ridex_pass@localhost:5432/ridex_db

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_in_production_min_32_chars
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your_refresh_token_secret_change_in_production
JWT_REFRESH_EXPIRES_IN=7d

# Stripe
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Google Maps (for backend directions API)
GOOGLE_MAPS_API_KEY=AIza...

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret

# ===== FRONTEND =====
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_MAPBOX_TOKEN=pk.eyJ1...
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

---

## 6. Backend

### 6.1 Entry Point — `src/index.ts`

```typescript
import { createServer } from 'http';
import app from './app';
import { initializeSocket } from './socket/socket';
import { validateEnv } from './config/env';
import { logger } from './utils/logger';

const env = validateEnv();

const httpServer = createServer(app);
initializeSocket(httpServer);

httpServer.listen(env.PORT, () => {
  logger.info(`🚀 RideX API running on port ${env.PORT} in ${env.NODE_ENV} mode`);
});

process.on('unhandledRejection', (err: Error) => {
  logger.error('Unhandled rejection:', err);
  process.exit(1);
});
```

### 6.2 App Setup — `src/app.ts`

```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { errorHandler } from './middleware/errorHandler';
import { rateLimiter } from './middleware/rateLimiter';
import authRoutes from './modules/auth/auth.routes';
import userRoutes from './modules/users/users.routes';
import rideRoutes from './modules/rides/rides.routes';
import driverRoutes from './modules/drivers/drivers.routes';
import paymentRoutes from './modules/payments/payments.routes';
import mapsRoutes from './modules/maps/maps.routes';
import adminRoutes from './modules/admin/admin.routes';

const app = express();

// Security & Parsing
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
// Raw body for Stripe webhooks BEFORE json parser
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '10mb' }));
app.use(morgan('combined'));
app.use(rateLimiter);

// Health check
app.get('/health', (_, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/rides', rideRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/maps', mapsRoutes);
app.use('/api/admin', adminRoutes);

// 404
app.use((_, res) => res.status(404).json({ error: 'Route not found' }));

// Global error handler (must be last)
app.use(errorHandler);

export default app;
```

### 6.3 Config — `src/config/env.ts`

```typescript
import { cleanEnv, str, port, num } from 'envalid';

export const validateEnv = () => cleanEnv(process.env, {
  NODE_ENV: str({ choices: ['development', 'production', 'test'] }),
  PORT: port({ default: 5000 }),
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

export type Env = ReturnType<typeof validateEnv>;
```

### 6.4 Auth Module

#### `src/modules/auth/auth.schema.ts`
```typescript
import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2).max(50),
  email: z.string().email(),
  phone: z.string().regex(/^\+?[1-9]\d{9,14}$/, 'Invalid phone number'),
  password: z.string().min(8).regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Must contain uppercase, lowercase, and number'
  ),
  role: z.enum(['RIDER', 'DRIVER']).default('RIDER'),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export const refreshSchema = z.object({
  refreshToken: z.string(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
```

#### `src/modules/auth/auth.service.ts`
```typescript
import bcrypt from 'bcryptjs';
import { prisma } from '../../config/database';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import type { RegisterInput, LoginInput } from './auth.schema';
import { AppError } from '../../utils/AppError';

export class AuthService {
  async register(input: RegisterInput) {
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email: input.email }, { phone: input.phone }] }
    });
    if (existing) throw new AppError('Email or phone already registered', 409);

    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone,
        passwordHash,
        role: input.role,
      },
      select: { id: true, name: true, email: true, phone: true, role: true, avatarUrl: true, rating: true }
    });

    const accessToken = generateAccessToken({ userId: user.id, role: user.role });
    const refreshToken = generateRefreshToken({ userId: user.id });

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: await bcrypt.hash(refreshToken, 10) }
    });

    return { user, accessToken, refreshToken };
  }

  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({ where: { email: input.email } });
    if (!user) throw new AppError('Invalid credentials', 401);

    const isValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isValid) throw new AppError('Invalid credentials', 401);

    const accessToken = generateAccessToken({ userId: user.id, role: user.role });
    const refreshToken = generateRefreshToken({ userId: user.id });

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: await bcrypt.hash(refreshToken, 10) }
    });

    const { passwordHash: _, refreshToken: __, ...safeUser } = user;
    return { user: safeUser, accessToken, refreshToken };
  }

  async refresh(token: string) {
    const payload = verifyRefreshToken(token) as { userId: string };
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user || !user.refreshToken) throw new AppError('Invalid refresh token', 401);

    const isValid = await bcrypt.compare(token, user.refreshToken);
    if (!isValid) throw new AppError('Invalid refresh token', 401);

    const accessToken = generateAccessToken({ userId: user.id, role: user.role });
    const newRefreshToken = generateRefreshToken({ userId: user.id });

    await prisma.user.update({
      where: { id: user.id },
      data: { refreshToken: await bcrypt.hash(newRefreshToken, 10) }
    });

    return { accessToken, refreshToken: newRefreshToken };
  }

  async logout(userId: string) {
    await prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null }
    });
  }
}
```

#### `src/modules/auth/auth.controller.ts`
```typescript
import { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { registerSchema, loginSchema, refreshSchema } from './auth.schema';
import { asyncHandler } from '../../utils/asyncHandler';

const service = new AuthService();

export const register = asyncHandler(async (req: Request, res: Response) => {
  const input = registerSchema.parse(req.body);
  const result = await service.register(input);
  res.status(201).json({ success: true, data: result });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const input = loginSchema.parse(req.body);
  const result = await service.login(input);
  res.json({ success: true, data: result });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = refreshSchema.parse(req.body);
  const result = await service.refresh(refreshToken);
  res.json({ success: true, data: result });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  await service.logout(req.user!.userId);
  res.json({ success: true, message: 'Logged out' });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  res.json({ success: true, data: req.user });
});
```

#### `src/modules/auth/auth.routes.ts`
```typescript
import { Router } from 'express';
import { register, login, refresh, logout, me } from './auth.controller';
import { authenticate } from '../../middleware/auth';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', authenticate, logout);
router.get('/me', authenticate, me);

export default router;
```

### 6.5 Rides Module

#### `src/modules/rides/rides.service.ts`
```typescript
import { prisma } from '../../config/database';
import { redis } from '../../config/redis';
import { AppError } from '../../utils/AppError';
import { calculateFare } from '../../utils/pricing';
import { getSocketIO } from '../../socket/socket';
import { EVENTS } from '../../socket/events';
import type { CabType } from '@prisma/client';

export class RidesService {
  // Step 1: Rider requests an estimate
  async getEstimate(params: {
    pickupLat: number; pickupLng: number;
    dropoffLat: number; dropoffLng: number;
    cabType: CabType;
  }) {
    const { MapsService } = await import('../maps/maps.service');
    const mapsService = new MapsService();
    
    const directions = await mapsService.getDirections(
      { lat: params.pickupLat, lng: params.pickupLng },
      { lat: params.dropoffLat, lng: params.dropoffLng }
    );

    const fare = calculateFare({
      distanceKm: directions.distanceKm,
      durationMin: directions.durationMin,
      cabType: params.cabType,
    });

    return { ...directions, ...fare };
  }

  // Step 2: Rider confirms and creates ride
  async createRide(riderId: string, input: {
    pickupAddress: string; pickupLat: number; pickupLng: number;
    dropoffAddress: string; dropoffLat: number; dropoffLng: number;
    cabType: CabType;
    estimatedDistance: number; estimatedDuration: number;
    baseFare: number; distanceFare: number; surgeFactor: number; totalFare: number;
  }) {
    const ride = await prisma.ride.create({
      data: { riderId, ...input, status: 'PENDING' },
      include: {
        rider: { select: { id: true, name: true, phone: true, avatarUrl: true, rating: true } }
      }
    });

    // Notify nearby available drivers
    await this.notifyNearbyDrivers(ride);

    return ride;
  }

  private async notifyNearbyDrivers(ride: any) {
    const io = getSocketIO();
    // Get all online drivers of matching cab type from Redis
    const driverIds = await this.getOnlineDriverIds(ride.cabType);
    
    for (const driverId of driverIds) {
      // Find the socket room for this driver
      io.to(`driver:${driverId}`).emit(EVENTS.RIDE_REQUEST, {
        rideId: ride.id,
        pickup: { address: ride.pickupAddress, lat: ride.pickupLat, lng: ride.pickupLng },
        dropoff: { address: ride.dropoffAddress, lat: ride.dropoffLat, lng: ride.dropoffLng },
        rider: ride.rider,
        totalFare: ride.totalFare,
        estimatedDistance: ride.estimatedDistance,
        estimatedDuration: ride.estimatedDuration,
      });
    }

    // Auto-cancel if no driver accepts within 2 minutes
    setTimeout(async () => {
      const current = await prisma.ride.findUnique({ where: { id: ride.id } });
      if (current?.status === 'PENDING') {
        await this.cancelRide(ride.id, ride.riderId, 'No drivers available');
      }
    }, 120000);
  }

  async acceptRide(rideId: string, driverId: string) {
    const ride = await prisma.ride.findUnique({ where: { id: rideId } });
    if (!ride) throw new AppError('Ride not found', 404);
    if (ride.status !== 'PENDING') throw new AppError('Ride no longer available', 409);

    const driver = await prisma.driverProfile.findUnique({
      where: { id: driverId },
      include: { user: { select: { id: true, name: true, phone: true, avatarUrl: true, rating: true } } }
    });
    if (!driver) throw new AppError('Driver profile not found', 404);

    const updatedRide = await prisma.ride.update({
      where: { id: rideId },
      data: { driverId, status: 'ACCEPTED', acceptedAt: new Date() }
    });

    const io = getSocketIO();
    // Notify rider their ride was accepted
    io.to(`rider:${ride.riderId}`).emit(EVENTS.RIDE_ACCEPTED, {
      ride: updatedRide,
      driver: {
        id: driver.id,
        name: driver.user.name,
        phone: driver.user.phone,
        avatarUrl: driver.user.avatarUrl,
        rating: driver.user.rating,
        vehicleMake: driver.vehicleMake,
        vehicleModel: driver.vehicleModel,
        vehiclePlate: driver.vehiclePlate,
        vehicleColor: driver.vehicleColor,
        currentLat: driver.currentLat,
        currentLng: driver.currentLng,
      }
    });

    return { ride: updatedRide, driver };
  }

  async updateRideStatus(rideId: string, driverId: string, status: 'DRIVER_ARRIVED' | 'IN_PROGRESS' | 'COMPLETED') {
    const ride = await prisma.ride.findUnique({ where: { id: rideId } });
    if (!ride || ride.driverId !== driverId) throw new AppError('Unauthorized', 403);

    const timestamps: Record<string, Date> = {};
    if (status === 'DRIVER_ARRIVED') timestamps.arrivedAt = new Date();
    if (status === 'IN_PROGRESS') timestamps.startedAt = new Date();
    if (status === 'COMPLETED') {
      timestamps.completedAt = new Date();
      // Calculate actual fare based on actual duration
      const actualDuration = ride.startedAt 
        ? Math.ceil((Date.now() - ride.startedAt.getTime()) / 60000)
        : ride.estimatedDuration;
      timestamps.actualDuration = actualDuration as any;
      timestamps.actualFare = ride.totalFare as any;
    }

    const updatedRide = await prisma.ride.update({
      where: { id: rideId },
      data: { status, ...timestamps }
    });

    const io = getSocketIO();
    io.to(`rider:${ride.riderId}`).emit(EVENTS.RIDE_STATUS_UPDATED, { status, ride: updatedRide });

    if (status === 'COMPLETED') {
      // Trigger payment intent creation
      const { PaymentsService } = await import('../payments/payments.service');
      const paymentsService = new PaymentsService();
      await paymentsService.createPaymentIntent(ride.id, ride.riderId);
      
      // Update driver earnings
      await prisma.driverProfile.update({
        where: { id: driverId },
        data: { totalEarnings: { increment: ride.totalFare * 0.8 } } // 80% to driver
      });
    }

    return updatedRide;
  }

  async cancelRide(rideId: string, userId: string, reason?: string) {
    const ride = await prisma.ride.findUnique({ where: { id: rideId } });
    if (!ride) throw new AppError('Ride not found', 404);
    
    const canCancel = ['PENDING', 'ACCEPTED', 'DRIVER_ARRIVED'].includes(ride.status);
    if (!canCancel) throw new AppError('Cannot cancel ride in current status', 400);

    const updatedRide = await prisma.ride.update({
      where: { id: rideId },
      data: { status: 'CANCELLED', cancelledAt: new Date(), cancelReason: reason }
    });

    const io = getSocketIO();
    if (ride.driverId) {
      io.to(`driver:${ride.driverId}`).emit(EVENTS.RIDE_CANCELLED, { rideId, reason });
    }
    io.to(`rider:${ride.riderId}`).emit(EVENTS.RIDE_CANCELLED, { rideId, reason });

    return updatedRide;
  }

  async getRideHistory(userId: string, role: 'RIDER' | 'DRIVER', page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const where = role === 'RIDER' ? { riderId: userId } : { driver: { userId } };
    
    const [rides, total] = await Promise.all([
      prisma.ride.findMany({
        where,
        skip,
        take: limit,
        orderBy: { requestedAt: 'desc' },
        include: {
          rider: { select: { name: true, avatarUrl: true } },
          driver: {
            include: {
              user: { select: { name: true, avatarUrl: true } }
            }
          },
          payment: true,
          rating: true,
        }
      }),
      prisma.ride.count({ where })
    ]);

    return { rides, total, page, pages: Math.ceil(total / limit) };
  }

  private async getOnlineDriverIds(cabType: CabType): Promise<string[]> {
    const drivers = await prisma.driverProfile.findMany({
      where: { isOnline: true, isApproved: true, cabType },
      select: { id: true }
    });
    return drivers.map(d => d.id);
  }
}
```

### 6.6 Pricing Utility — `src/utils/pricing.ts`

```typescript
import type { CabType } from '@prisma/client';

interface FareParams {
  distanceKm: number;
  durationMin: number;
  cabType: CabType;
  surgeFactor?: number;
}

interface FareConfig {
  baseFare: number;        // base booking fee
  perKm: number;          // per km rate
  perMin: number;         // per minute rate
  minFare: number;        // minimum fare
}

const CAB_PRICING: Record<CabType, FareConfig> = {
  ECONOMY:  { baseFare: 2.50, perKm: 0.90, perMin: 0.10, minFare: 5.00 },
  COMFORT:  { baseFare: 3.50, perKm: 1.30, perMin: 0.15, minFare: 7.00 },
  XL:       { baseFare: 4.00, perKm: 1.60, perMin: 0.18, minFare: 9.00 },
  PREMIUM:  { baseFare: 6.00, perKm: 2.50, perMin: 0.25, minFare: 15.00 },
};

export function calculateFare({ distanceKm, durationMin, cabType, surgeFactor = 1.0 }: FareParams) {
  const config = CAB_PRICING[cabType];
  const baseFare = config.baseFare;
  const distanceFare = distanceKm * config.perKm;
  const timeFare = durationMin * config.perMin;
  const subtotal = baseFare + distanceFare + timeFare;
  const totalFare = Math.max(subtotal * surgeFactor, config.minFare);

  return {
    baseFare: Number(baseFare.toFixed(2)),
    distanceFare: Number((distanceFare + timeFare).toFixed(2)),
    surgeFactor,
    totalFare: Number(totalFare.toFixed(2)),
  };
}

// Detect surge pricing based on demand
export async function getSurgeFactor(lat: number, lng: number): Promise<number> {
  // In production: check active rides vs available drivers in area
  // Simple implementation: return 1.0 - 2.5 based on time of day
  const hour = new Date().getHours();
  const isPeakMorning = hour >= 7 && hour <= 9;
  const isPeakEvening = hour >= 17 && hour <= 20;
  if (isPeakMorning || isPeakEvening) return 1.5;
  return 1.0;
}
```

### 6.7 Maps Module — `src/modules/maps/maps.service.ts`

```typescript
import { Client } from '@googlemaps/google-maps-services-js';
import { AppError } from '../../utils/AppError';
import { redis } from '../../config/redis';

const client = new Client();

export class MapsService {
  async geocode(address: string) {
    const cacheKey = `geocode:${address}`;
    const cached = await redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const response = await client.geocode({
      params: { address, key: process.env.GOOGLE_MAPS_API_KEY! }
    });

    if (!response.data.results[0]) throw new AppError('Location not found', 404);
    const result = {
      address: response.data.results[0].formatted_address,
      lat: response.data.results[0].geometry.location.lat,
      lng: response.data.results[0].geometry.location.lng,
    };

    await redis.setex(cacheKey, 3600, JSON.stringify(result));
    return result;
  }

  async reverseGeocode(lat: number, lng: number) {
    const cacheKey = `revgeo:${lat.toFixed(4)}:${lng.toFixed(4)}`;
    const cached = await redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const response = await client.reverseGeocode({
      params: { latlng: { lat, lng }, key: process.env.GOOGLE_MAPS_API_KEY! }
    });

    const address = response.data.results[0]?.formatted_address || 'Unknown location';
    await redis.setex(cacheKey, 3600, JSON.stringify({ address }));
    return { address };
  }

  async getDirections(
    origin: { lat: number; lng: number },
    destination: { lat: number; lng: number }
  ) {
    const response = await client.directions({
      params: {
        origin: `${origin.lat},${origin.lng}`,
        destination: `${destination.lat},${destination.lng}`,
        key: process.env.GOOGLE_MAPS_API_KEY!,
      }
    });

    const route = response.data.routes[0];
    if (!route) throw new AppError('No route found', 404);

    const leg = route.legs[0];
    return {
      distanceKm: leg.distance.value / 1000,
      durationMin: Math.ceil(leg.duration.value / 60),
      distanceText: leg.distance.text,
      durationText: leg.duration.text,
      polyline: route.overview_polyline.points,
    };
  }

  async autocomplete(input: string, sessionToken: string) {
    const response = await client.placeAutocomplete({
      params: {
        input,
        sessiontoken: sessionToken,
        key: process.env.GOOGLE_MAPS_API_KEY!,
      }
    });
    return response.data.predictions.map(p => ({
      placeId: p.place_id,
      description: p.description,
      mainText: p.structured_formatting.main_text,
      secondaryText: p.structured_formatting.secondary_text,
    }));
  }
}
```

### 6.8 Socket System — `src/socket/socket.ts`

```typescript
import { Server, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import { redis } from '../config/redis';
import { prisma } from '../config/database';
import { EVENTS } from './events';
import { setupRideHandlers } from './handlers/rideHandlers';
import { setupDriverHandlers } from './handlers/driverHandlers';
import { setupLocationHandlers } from './handlers/locationHandlers';
import { logger } from '../utils/logger';

let io: Server;

export function initializeSocket(httpServer: HttpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      credentials: true,
    },
    pingTimeout: 60000,
  });

  // Auth middleware for Socket
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.split(' ')[1];
      if (!token) return next(new Error('Authentication required'));

      const payload = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string; role: string };
      const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, role: true, driverProfile: { select: { id: true } } }
      });
      if (!user) return next(new Error('User not found'));

      socket.data.userId = user.id;
      socket.data.role = user.role;
      socket.data.driverProfileId = user.driverProfile?.id;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', async (socket: Socket) => {
    const { userId, role, driverProfileId } = socket.data;
    logger.info(`Socket connected: ${userId} (${role})`);

    // Join personal room
    if (role === 'RIDER') {
      socket.join(`rider:${userId}`);
    } else if (role === 'DRIVER' && driverProfileId) {
      socket.join(`driver:${driverProfileId}`);
      // Mark driver as connected in Redis
      await redis.set(`driver:socket:${driverProfileId}`, socket.id, 'EX', 86400);
    }

    // Register handlers
    setupRideHandlers(io, socket);
    setupDriverHandlers(io, socket);
    setupLocationHandlers(io, socket);

    socket.on('disconnect', async () => {
      logger.info(`Socket disconnected: ${userId}`);
      if (role === 'DRIVER' && driverProfileId) {
        await redis.del(`driver:socket:${driverProfileId}`);
      }
    });
  });

  return io;
}

export function getSocketIO(): Server {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
}
```

#### `src/socket/events.ts`
```typescript
export const EVENTS = {
  // Ride lifecycle
  RIDE_REQUEST:         'ride:request',
  RIDE_ACCEPTED:        'ride:accepted',
  RIDE_REJECTED:        'ride:rejected',
  RIDE_CANCELLED:       'ride:cancelled',
  RIDE_STATUS_UPDATED:  'ride:status_updated',
  
  // Location
  DRIVER_LOCATION:      'driver:location',
  DRIVER_ONLINE:        'driver:online',
  DRIVER_OFFLINE:       'driver:offline',
  
  // Chat
  MESSAGE_SEND:         'message:send',
  MESSAGE_RECEIVED:     'message:received',
  
  // Errors
  ERROR:                'error',
} as const;
```

#### `src/socket/handlers/locationHandlers.ts`
```typescript
import { Server, Socket } from 'socket.io';
import { prisma } from '../../config/database';
import { redis } from '../../config/redis';
import { EVENTS } from '../events';

export function setupLocationHandlers(io: Server, socket: Socket) {
  // Driver sends their location every 3 seconds
  socket.on(EVENTS.DRIVER_LOCATION, async (data: { lat: number; lng: number; heading?: number }) => {
    const { driverProfileId } = socket.data;
    if (!driverProfileId) return;

    // Store in Redis for fast access
    await redis.set(
      `driver:location:${driverProfileId}`,
      JSON.stringify({ lat: data.lat, lng: data.lng, heading: data.heading, timestamp: Date.now() }),
      'EX', 30 // expire after 30s if no update
    );

    // Update DB every 10th update (to avoid hammering postgres)
    const updateCount = await redis.incr(`driver:loc:count:${driverProfileId}`);
    if (updateCount % 10 === 0) {
      await prisma.driverProfile.update({
        where: { id: driverProfileId },
        data: { currentLat: data.lat, currentLng: data.lng, lastLocationAt: new Date() }
      });
    }

    // Find if driver has an active ride and notify the rider
    const activeRide = await prisma.ride.findFirst({
      where: {
        driverId: driverProfileId,
        status: { in: ['ACCEPTED', 'DRIVER_ARRIVED', 'IN_PROGRESS'] }
      },
      select: { riderId: true }
    });

    if (activeRide) {
      io.to(`rider:${activeRide.riderId}`).emit(EVENTS.DRIVER_LOCATION, {
        lat: data.lat,
        lng: data.lng,
        heading: data.heading,
      });
    }
  });
}
```

### 6.9 Payments — `src/modules/payments/payments.service.ts`

```typescript
import Stripe from 'stripe';
import { prisma } from '../../config/database';
import { AppError } from '../../utils/AppError';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2023-10-16' });

export class PaymentsService {
  async createPaymentIntent(rideId: string, userId: string) {
    const ride = await prisma.ride.findUnique({ where: { id: rideId } });
    if (!ride) throw new AppError('Ride not found', 404);

    const amountCents = Math.round(ride.totalFare * 100);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountCents,
      currency: 'usd',
      metadata: { rideId, userId },
      automatic_payment_methods: { enabled: true },
    });

    const payment = await prisma.payment.upsert({
      where: { rideId },
      create: {
        rideId,
        userId,
        stripePaymentIntentId: paymentIntent.id,
        amount: ride.totalFare,
        status: 'PENDING',
      },
      update: {
        stripePaymentIntentId: paymentIntent.id,
        status: 'PENDING',
      }
    });

    return { clientSecret: paymentIntent.client_secret, payment };
  }

  async handleWebhook(rawBody: Buffer, signature: string) {
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(rawBody, signature, process.env.STRIPE_WEBHOOK_SECRET!);
    } catch {
      throw new AppError('Invalid webhook signature', 400);
    }

    if (event.type === 'payment_intent.succeeded') {
      const pi = event.data.object as Stripe.PaymentIntent;
      await prisma.payment.update({
        where: { stripePaymentIntentId: pi.id },
        data: { status: 'COMPLETED' }
      });
    } else if (event.type === 'payment_intent.payment_failed') {
      const pi = event.data.object as Stripe.PaymentIntent;
      await prisma.payment.update({
        where: { stripePaymentIntentId: pi.id },
        data: { status: 'FAILED' }
      });
    }

    return { received: true };
  }

  async getDriverEarnings(driverProfileId: string, period: 'day' | 'week' | 'month') {
    const now = new Date();
    const startDate = new Date();
    if (period === 'day') startDate.setDate(now.getDate() - 1);
    else if (period === 'week') startDate.setDate(now.getDate() - 7);
    else startDate.setMonth(now.getMonth() - 1);

    const rides = await prisma.ride.findMany({
      where: {
        driverId: driverProfileId,
        status: 'COMPLETED',
        completedAt: { gte: startDate },
      },
      select: { completedAt: true, totalFare: true }
    });

    const totalEarnings = rides.reduce((sum, r) => sum + r.totalFare * 0.8, 0);
    const totalRides = rides.length;

    // Group by day for chart
    const earningsByDay: Record<string, number> = {};
    rides.forEach(ride => {
      const day = ride.completedAt!.toISOString().split('T')[0];
      earningsByDay[day] = (earningsByDay[day] || 0) + ride.totalFare * 0.8;
    });

    return { totalEarnings, totalRides, earningsByDay };
  }
}
```

---

## 7. Frontend

### 7.1 CSS Variables & Theme — `src/index.css`

```css
@import 'aos/dist/aos.css';
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&family=JetBrains+Mono:wght@400;500&display=swap');

:root {
  /* Colors */
  --bg-primary: #080810;
  --bg-secondary: #0f0f1a;
  --bg-card: #131320;
  --bg-card-hover: #1a1a2e;
  --accent-orange: #ff6b35;
  --accent-orange-dim: rgba(255, 107, 53, 0.12);
  --accent-coral: #ff4757;
  --accent-green: #2ed573;
  --accent-blue: #1e90ff;
  --text-primary: #f0f0f8;
  --text-secondary: #8888a8;
  --text-muted: #55556a;
  --border: rgba(255, 255, 255, 0.06);
  --border-active: rgba(255, 107, 53, 0.3);
  --shadow-orange: 0 0 40px rgba(255, 107, 53, 0.15);
  --shadow-card: 0 8px 32px rgba(0, 0, 0, 0.4);
  --radius: 16px;
  --radius-sm: 10px;
  
  /* Map overlay */
  --map-overlay: rgba(8, 8, 16, 0.85);
}

* { box-sizing: border-box; }

html { scroll-behavior: smooth; }

body {
  font-family: 'DM Sans', sans-serif;
  background: var(--bg-primary);
  color: var(--text-primary);
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
}

h1, h2, h3, h4, h5, h6 {
  font-family: 'Syne', sans-serif;
  font-weight: 700;
}

.mono {
  font-family: 'JetBrains Mono', monospace;
}

/* Glassmorphism card */
.glass {
  background: rgba(19, 19, 32, 0.75);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

/* Scrollbar */
::-webkit-scrollbar { width: 4px; }
::-webkit-scrollbar-track { background: var(--bg-secondary); }
::-webkit-scrollbar-thumb { background: var(--text-muted); border-radius: 2px; }

/* Mapbox overrides */
.mapboxgl-ctrl-bottom-left,
.mapboxgl-ctrl-bottom-right { display: none !important; }
.mapboxgl-ctrl-top-right { top: 80px; }

/* Custom driver marker */
.driver-marker {
  width: 48px;
  height: 48px;
  background: var(--accent-orange);
  border-radius: 50% 50% 50% 0;
  transform: rotate(-45deg);
  border: 3px solid white;
  box-shadow: 0 4px 20px rgba(255, 107, 53, 0.5);
  transition: all 0.3s ease;
}

/* Pulse animation for driver marker */
@keyframes markerPulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(255, 107, 53, 0.4); }
  50% { box-shadow: 0 0 0 16px rgba(255, 107, 53, 0); }
}
.driver-marker.active { animation: markerPulse 2s infinite; }

/* Bottom sheet drag handle */
.sheet-handle {
  width: 40px;
  height: 4px;
  background: var(--text-muted);
  border-radius: 2px;
  margin: 0 auto 16px;
}

/* Gradient text */
.gradient-text {
  background: linear-gradient(135deg, #ff6b35, #ff4757);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* Skeleton loading */
@keyframes shimmer {
  0% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
}
.skeleton {
  background: linear-gradient(90deg, var(--bg-card) 25%, var(--bg-card-hover) 50%, var(--bg-card) 75%);
  background-size: 1000px 100%;
  animation: shimmer 2s infinite linear;
  border-radius: 8px;
}

/* Status dot */
.status-dot {
  width: 8px; height: 8px;
  border-radius: 50%;
  display: inline-block;
}
.status-dot.online { background: var(--accent-green); box-shadow: 0 0 8px var(--accent-green); }
.status-dot.offline { background: var(--text-muted); }
```

### 7.2 Zustand Stores

#### `src/store/authStore.ts`
```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'RIDER' | 'DRIVER' | 'ADMIN';
  avatarUrl?: string;
  rating: number;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  setAccessToken: (token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      setAuth: (user, accessToken, refreshToken) =>
        set({ user, accessToken, refreshToken, isAuthenticated: true }),
      setAccessToken: (token) => set({ accessToken: token }),
      logout: () => set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false }),
    }),
    { name: 'ridex-auth', partialize: (state) => ({ refreshToken: state.refreshToken, user: state.user }) }
  )
);
```

#### `src/store/rideStore.ts`
```typescript
import { create } from 'zustand';
import type { CabType } from '../types';

type RidePhase =
  | 'idle'
  | 'selecting_location'
  | 'viewing_estimate'
  | 'searching_driver'
  | 'driver_found'
  | 'driver_arriving'
  | 'in_progress'
  | 'completed'
  | 'rating';

interface Location {
  address: string;
  lat: number;
  lng: number;
}

interface Driver {
  id: string;
  name: string;
  phone: string;
  avatarUrl?: string;
  rating: number;
  vehicleMake: string;
  vehicleModel: string;
  vehiclePlate: string;
  vehicleColor: string;
  currentLat?: number;
  currentLng?: number;
}

interface Estimate {
  distanceKm: number;
  durationMin: number;
  distanceText: string;
  durationText: string;
  baseFare: number;
  distanceFare: number;
  surgeFactor: number;
  totalFare: number;
}

interface RideState {
  phase: RidePhase;
  rideId: string | null;
  pickup: Location | null;
  dropoff: Location | null;
  selectedCabType: CabType;
  estimate: Estimate | null;
  driver: Driver | null;
  driverLocation: { lat: number; lng: number; heading?: number } | null;
  
  setPhase: (phase: RidePhase) => void;
  setPickup: (loc: Location | null) => void;
  setDropoff: (loc: Location | null) => void;
  setCabType: (type: CabType) => void;
  setEstimate: (est: Estimate | null) => void;
  setRideId: (id: string | null) => void;
  setDriver: (driver: Driver | null) => void;
  setDriverLocation: (loc: { lat: number; lng: number; heading?: number } | null) => void;
  reset: () => void;
}

export const useRideStore = create<RideState>((set) => ({
  phase: 'idle',
  rideId: null,
  pickup: null,
  dropoff: null,
  selectedCabType: 'ECONOMY',
  estimate: null,
  driver: null,
  driverLocation: null,

  setPhase: (phase) => set({ phase }),
  setPickup: (pickup) => set({ pickup }),
  setDropoff: (dropoff) => set({ dropoff }),
  setCabType: (selectedCabType) => set({ selectedCabType }),
  setEstimate: (estimate) => set({ estimate }),
  setRideId: (rideId) => set({ rideId }),
  setDriver: (driver) => set({ driver }),
  setDriverLocation: (driverLocation) => set({ driverLocation }),
  reset: () => set({
    phase: 'idle', rideId: null, pickup: null, dropoff: null,
    estimate: null, driver: null, driverLocation: null,
  }),
}));
```

### 7.3 Axios Setup — `src/api/axios.ts`

```typescript
import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  timeout: 15000,
});

// Inject access token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let isRefreshing = false;
let failedQueue: Array<{ resolve: (v: string) => void; reject: (e: any) => void }> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token!);
  });
  failedQueue = [];
};

// Auto-refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          original.headers.Authorization = `Bearer ${token}`;
          return api(original);
        });
      }

      original._retry = true;
      isRefreshing = true;

      const refreshToken = useAuthStore.getState().refreshToken;
      if (!refreshToken) {
        useAuthStore.getState().logout();
        return Promise.reject(error);
      }

      try {
        const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/refresh`, { refreshToken });
        const { accessToken, refreshToken: newRefresh } = res.data.data;
        useAuthStore.getState().setAccessToken(accessToken);
        processQueue(null, accessToken);
        original.headers.Authorization = `Bearer ${accessToken}`;
        return api(original);
      } catch (err) {
        processQueue(err, null);
        useAuthStore.getState().logout();
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);

export default api;
```

### 7.4 Socket Hook — `src/hooks/useSocket.ts`

```typescript
import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import { useRideStore } from '../store/rideStore';
import toast from 'react-hot-toast';

let socket: Socket | null = null;

export function useSocket() {
  const { accessToken, isAuthenticated } = useAuthStore();
  const { setDriver, setDriverLocation, setPhase, setRideId } = useRideStore();

  useEffect(() => {
    if (!isAuthenticated || !accessToken) return;

    socket = io(import.meta.env.VITE_SOCKET_URL, {
      auth: { token: accessToken },
      transports: ['websocket'],
    });

    socket.on('connect', () => console.log('Socket connected'));

    socket.on('ride:accepted', (data) => {
      setDriver(data.driver);
      setPhase('driver_found');
      setRideId(data.ride.id);
      toast.success(`${data.driver.name} is on the way!`);
    });

    socket.on('ride:status_updated', ({ status }) => {
      if (status === 'DRIVER_ARRIVED') {
        setPhase('driver_arriving');
        toast('Your driver has arrived!', { icon: '🚗' });
      } else if (status === 'IN_PROGRESS') {
        setPhase('in_progress');
      } else if (status === 'COMPLETED') {
        setPhase('completed');
      }
    });

    socket.on('driver:location', (loc) => {
      setDriverLocation(loc);
    });

    socket.on('ride:cancelled', ({ reason }) => {
      setPhase('idle');
      toast.error(reason || 'Ride was cancelled');
    });

    socket.on('disconnect', () => console.log('Socket disconnected'));
    socket.on('error', (err) => toast.error(err.message));

    return () => {
      socket?.disconnect();
      socket = null;
    };
  }, [isAuthenticated, accessToken]);

  return socket;
}

export function getSocket(): Socket | null {
  return socket;
}
```

### 7.5 Landing Page — `src/pages/Landing/LandingPage.tsx`

```tsx
import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import AOS from 'aos';
import { Car, Shield, Zap, Star, MapPin, Clock, CreditCard } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const FEATURES = [
  { icon: Zap, title: 'Instant Matching', desc: 'Connect with a nearby driver in under 60 seconds' },
  { icon: Shield, title: 'Safe & Secure', desc: 'Every trip insured. Background-verified drivers.' },
  { icon: CreditCard, title: 'Cashless Payments', desc: 'Pay with card, wallet, or UPI. Auto-invoiced.' },
  { icon: Star, title: 'Top-Rated Drivers', desc: 'Only the best drivers with 4.8+ ratings serve you.' },
  { icon: Clock, title: 'Scheduled Rides', desc: 'Book ahead up to 7 days. Never miss an event.' },
  { icon: MapPin, title: 'Live Tracking', desc: 'Real-time GPS tracking with ETA updates every 3s.' },
];

const CAB_TYPES = [
  { type: 'ECONOMY', name: 'Economy', desc: 'Affordable everyday rides', price: 'From $5', emoji: '🚗' },
  { type: 'COMFORT', name: 'Comfort', desc: 'Extra legroom, premium feel', price: 'From $7', emoji: '🚙' },
  { type: 'XL', name: 'RideX XL', desc: 'Up to 6 passengers', price: 'From $9', emoji: '🚐' },
  { type: 'PREMIUM', name: 'Premium', desc: 'Luxury vehicles, top drivers', price: 'From $15', emoji: '🏎️' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const heroRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // Lenis smooth scroll
    const lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    const raf = (time: number) => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);

    // AOS
    AOS.init({ duration: 800, easing: 'ease-out-cubic', once: true, offset: 60 });

    // GSAP Hero animation
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.fromTo('.hero-badge', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6 })
      .fromTo('.hero-title span', { opacity: 0, y: 60, skewY: 5 }, 
        { opacity: 1, y: 0, skewY: 0, duration: 0.8, stagger: 0.1 }, '-=0.2')
      .fromTo('.hero-sub', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6 }, '-=0.4')
      .fromTo('.hero-cta', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.1 }, '-=0.3')
      .fromTo('.hero-stats', { opacity: 0 }, { opacity: 1, duration: 0.6 }, '-=0.2');

    // Parallax car icons
    gsap.to('.float-1', { y: -20, repeat: -1, yoyo: true, duration: 3, ease: 'sine.inOut' });
    gsap.to('.float-2', { y: -15, repeat: -1, yoyo: true, duration: 2.5, ease: 'sine.inOut', delay: 0.5 });
    gsap.to('.float-3', { y: -25, repeat: -1, yoyo: true, duration: 3.5, ease: 'sine.inOut', delay: 1 });

    return () => { lenis.destroy(); };
  }, []);

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 flex items-center justify-between"
        style={{ background: 'rgba(8,8,16,0.8)', backdropFilter: 'blur(20px)', borderBottom: '1px solid var(--border)' }}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--accent-orange)' }}>
            <Car size={18} color="white" />
          </div>
          <span className="text-xl font-bold" style={{ fontFamily: 'Syne, sans-serif' }}>RideX</span>
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.2 } }}
          className="flex gap-3">
          <button onClick={() => navigate('/login')}
            className="px-5 py-2 rounded-full text-sm font-medium transition-all"
            style={{ border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
            Log in
          </button>
          <button onClick={() => navigate('/signup')}
            className="px-5 py-2 rounded-full text-sm font-medium transition-all"
            style={{ background: 'var(--accent-orange)', color: 'white' }}>
            Get started
          </button>
        </motion.div>
      </nav>

      {/* Hero */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center px-6 pt-24 overflow-hidden">
        {/* Background grid */}
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,107,53,0.3) 1px, transparent 0)', backgroundSize: '48px 48px' }} />
        {/* Orange glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, var(--accent-orange), transparent)' }} />

        {/* Floating icons */}
        <div className="float-1 absolute top-32 left-16 text-5xl opacity-30">🚗</div>
        <div className="float-2 absolute top-48 right-24 text-4xl opacity-25">🚕</div>
        <div className="float-3 absolute bottom-32 left-32 text-3xl opacity-20">🏎️</div>

        <div className="relative z-10 text-center max-w-5xl mx-auto">
          <div className="hero-badge inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 text-sm font-medium"
            style={{ background: 'var(--accent-orange-dim)', border: '1px solid var(--border-active)', color: 'var(--accent-orange)' }}>
            <span className="status-dot online" />
            Now available in 50+ cities
          </div>

          <h1 ref={titleRef} className="hero-title text-7xl md:text-9xl font-black mb-6 leading-none tracking-tight overflow-hidden"
            style={{ fontFamily: 'Syne, sans-serif' }}>
            <span className="block">Go</span>
            <span className="block gradient-text">anywhere.</span>
          </h1>

          <p className="hero-sub text-xl md:text-2xl mb-10 max-w-xl mx-auto"
            style={{ color: 'var(--text-secondary)', fontWeight: 300 }}>
            A smarter, safer ride-sharing platform built for the modern commuter.
          </p>

          <div className="hero-cta flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <motion.button
              whileHover={{ scale: 1.04, boxShadow: 'var(--shadow-orange)' }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/signup')}
              className="px-8 py-4 rounded-2xl text-lg font-semibold"
              style={{ background: 'var(--accent-orange)', color: 'white' }}>
              Book your first ride →
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/signup?role=DRIVER')}
              className="px-8 py-4 rounded-2xl text-lg font-semibold"
              style={{ border: '1px solid var(--border)', color: 'var(--text-primary)', background: 'var(--bg-card)' }}>
              Become a driver
            </motion.button>
          </div>

          {/* Stats */}
          <div className="hero-stats flex flex-wrap justify-center gap-8">
            {[['2M+', 'Happy Riders'], ['50K+', 'Active Drivers'], ['99.2%', 'On-time rate'], ['4.9★', 'App Rating']].map(([val, label]) => (
              <div key={label} className="text-center">
                <div className="text-3xl font-black mono" style={{ color: 'var(--accent-orange)' }}>{val}</div>
                <div className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20" data-aos="fade-up">
            <h2 className="text-5xl font-black mb-4">Why RideX?</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Everything you need, nothing you don't.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div key={f.title}
                data-aos="fade-up" data-aos-delay={i * 80}
                whileHover={{ y: -4, borderColor: 'var(--border-active)' }}
                className="p-8 rounded-2xl cursor-default transition-all"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                  style={{ background: 'var(--accent-orange-dim)' }}>
                  <f.icon size={22} style={{ color: 'var(--accent-orange)' }} />
                </div>
                <h3 className="text-xl font-bold mb-2">{f.title}</h3>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.6 }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Cab Types */}
      <section className="py-32 px-6" style={{ background: 'var(--bg-secondary)' }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20" data-aos="fade-up">
            <h2 className="text-5xl font-black mb-4">Choose your ride</h2>
            <p style={{ color: 'var(--text-secondary)' }}>From budget to luxury, we've got every ride.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CAB_TYPES.map((cab, i) => (
              <motion.div key={cab.type}
                data-aos="zoom-in" data-aos-delay={i * 100}
                whileHover={{ scale: 1.04, boxShadow: 'var(--shadow-orange)' }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/signup')}
                className="p-6 rounded-2xl cursor-pointer text-center transition-all"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                <div className="text-5xl mb-4">{cab.emoji}</div>
                <h3 className="text-xl font-bold mb-1">{cab.name}</h3>
                <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>{cab.desc}</p>
                <span className="text-sm font-bold mono" style={{ color: 'var(--accent-orange)' }}>{cab.price}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-40 px-6 text-center" data-aos="fade-up">
        <h2 className="text-6xl font-black mb-6">Ready to ride?</h2>
        <p className="text-xl mb-10" style={{ color: 'var(--text-secondary)' }}>Join millions who trust RideX daily.</p>
        <motion.button
          whileHover={{ scale: 1.05, boxShadow: 'var(--shadow-orange)' }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/signup')}
          className="px-12 py-5 rounded-2xl text-xl font-bold"
          style={{ background: 'var(--accent-orange)', color: 'white' }}>
          Start for free →
        </motion.button>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 text-center" style={{ borderTop: '1px solid var(--border)', color: 'var(--text-muted)' }}>
        <p>© 2026 RideX. All rights reserved.</p>
      </footer>
    </div>
  );
}
```

### 7.6 Rider Dashboard — `src/pages/Rider/DashboardPage.tsx`

```tsx
import { useEffect, useRef, useState, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { useRideStore } from '../../store/rideStore';
import { useAuthStore } from '../../store/authStore';
import { useSocket } from '../../hooks/useSocket';
import LocationSearch from '../../components/map/LocationSearch';
import CabSelector from '../../components/ride/CabSelector';
import DriverCard from '../../components/ride/DriverCard';
import ActiveRideOverlay from '../../components/ride/ActiveRideOverlay';
import api from '../../api/axios';
import toast from 'react-hot-toast';

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

const MAPBOX_DARK_STYLE = 'mapbox://styles/mapbox/dark-v11';

export default function DashboardPage() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const driverMarkerRef = useRef<mapboxgl.Marker | null>(null);
  
  const { user } = useAuthStore();
  const { phase, pickup, dropoff, selectedCabType, estimate, driver, driverLocation, rideId,
          setPhase, setEstimate, setRideId, reset } = useRideStore();
  
  const socket = useSocket();
  const [isLoadingEstimate, setIsLoadingEstimate] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [sheetHeight, setSheetHeight] = useState<'collapsed' | 'half' | 'full'>('half');

  // Init map
  useEffect(() => {
    if (!mapContainer.current || map.current) return;
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: MAPBOX_DARK_STYLE,
      center: [78.9629, 20.5937], // India center default
      zoom: 12,
      pitch: 45,
      bearing: 0,
    });

    map.current.addControl(new mapboxgl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      trackUserLocation: true,
    }));

    // Animate camera on load
    map.current.on('load', () => {
      map.current!.easeTo({ pitch: 60, zoom: 13, duration: 2000 });
    });

    return () => { map.current?.remove(); map.current = null; };
  }, []);

  // Get estimate when both locations selected
  useEffect(() => {
    if (!pickup || !dropoff) return;
    fetchEstimate();
  }, [pickup, dropoff, selectedCabType]);

  const fetchEstimate = async () => {
    if (!pickup || !dropoff) return;
    setIsLoadingEstimate(true);
    try {
      const res = await api.get('/rides/estimate', {
        params: {
          pickupLat: pickup.lat, pickupLng: pickup.lng,
          dropoffLat: dropoff.lat, dropoffLng: dropoff.lng,
          cabType: selectedCabType,
        }
      });
      setEstimate(res.data.data);
      setPhase('viewing_estimate');

      // Draw route on map
      drawRoute(res.data.data.polyline, pickup, dropoff);
    } catch {
      toast.error('Could not fetch route. Try again.');
    } finally {
      setIsLoadingEstimate(false);
    }
  };

  const drawRoute = useCallback((polyline: string, pickup: any, dropoff: any) => {
    if (!map.current) return;
    
    // Decode polyline and add route layer
    // Install @mapbox/polyline for decoding
    import('@mapbox/polyline').then(({ decode }) => {
      const coords = decode(polyline).map(([lat, lng]: [number, number]) => [lng, lat]);
      
      if (map.current!.getSource('route')) {
        (map.current!.getSource('route') as mapboxgl.GeoJSONSource).setData({
          type: 'Feature',
          properties: {},
          geometry: { type: 'LineString', coordinates: coords }
        });
      } else {
        map.current!.addSource('route', {
          type: 'geojson',
          data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: coords } }
        });
        map.current!.addLayer({
          id: 'route',
          type: 'line',
          source: 'route',
          layout: { 'line-join': 'round', 'line-cap': 'round' },
          paint: {
            'line-color': '#ff6b35',
            'line-width': 4,
            'line-opacity': 0.85,
          }
        });
      }

      // Fit map to route
      const bounds = new mapboxgl.LngLatBounds();
      coords.forEach((c: number[]) => bounds.extend(c as [number, number]));
      bounds.extend([pickup.lng, pickup.lat]);
      bounds.extend([dropoff.lng, dropoff.lat]);
      map.current!.fitBounds(bounds, { padding: 80, duration: 1200 });
    });
  }, []);

  // Update driver marker
  useEffect(() => {
    if (!driverLocation || !map.current) return;
    
    if (driverMarkerRef.current) {
      // Smooth marker move with GSAP
      const current = driverMarkerRef.current.getLngLat();
      gsap.to({ lat: current.lat, lng: current.lng }, {
        lat: driverLocation.lat,
        lng: driverLocation.lng,
        duration: 1.5,
        ease: 'power2.out',
        onUpdate: function() {
          driverMarkerRef.current?.setLngLat([this.targets()[0].lng, this.targets()[0].lat]);
        }
      });
    } else {
      const el = document.createElement('div');
      el.className = 'driver-marker active';
      driverMarkerRef.current = new mapboxgl.Marker({ element: el, rotation: driverLocation.heading || 0 })
        .setLngLat([driverLocation.lng, driverLocation.lat])
        .addTo(map.current);
    }
  }, [driverLocation]);

  const bookRide = async () => {
    if (!pickup || !dropoff || !estimate) return;
    setIsBooking(true);
    try {
      const res = await api.post('/rides', {
        pickupAddress: pickup.address, pickupLat: pickup.lat, pickupLng: pickup.lng,
        dropoffAddress: dropoff.address, dropoffLat: dropoff.lat, dropoffLng: dropoff.lng,
        cabType: selectedCabType,
        ...estimate,
      });
      setRideId(res.data.data.id);
      setPhase('searching_driver');
      toast('Looking for a driver...', { icon: '🔍', duration: 5000 });
    } catch {
      toast.error('Failed to book ride. Try again.');
    } finally {
      setIsBooking(false);
    }
  };

  const cancelRide = async () => {
    if (!rideId) return;
    try {
      await api.patch(`/rides/${rideId}/cancel`, { reason: 'Cancelled by rider' });
      reset();
      toast('Ride cancelled');
    } catch {
      toast.error('Failed to cancel ride');
    }
  };

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Full-screen Map */}
      <div ref={mapContainer} className="absolute inset-0" />

      {/* Top gradient overlay */}
      <div className="absolute top-0 left-0 right-0 h-32 pointer-events-none z-10"
        style={{ background: 'linear-gradient(to bottom, rgba(8,8,16,0.9), transparent)' }} />

      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 z-20 px-5 pt-safe-top pt-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={user?.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`}
              className="w-10 h-10 rounded-full border-2" style={{ borderColor: 'var(--accent-orange)' }} />
            <div>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Welcome back</p>
              <p className="font-bold text-sm">{user?.name}</p>
            </div>
          </div>
          <button className="w-10 h-10 rounded-full flex items-center justify-center glass">
            <span>☰</span>
          </button>
        </div>
      </div>

      {/* Bottom Sheet */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 z-30 rounded-t-3xl overflow-hidden"
        style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border)', maxHeight: '80vh' }}
        initial={{ y: '60%' }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}>
        
        <div className="sheet-handle mt-3" />

        <div className="px-5 pb-8 overflow-y-auto" style={{ maxHeight: '75vh' }}>
          {/* IDLE / LOCATION SELECTION */}
          {(phase === 'idle' || phase === 'selecting_location' || phase === 'viewing_estimate') && (
            <div>
              <h2 className="text-2xl font-black mb-5">Go anywhere</h2>
              <LocationSearch />
              
              {pickup && dropoff && (
                <AnimatePresence>
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    <CabSelector estimate={estimate} isLoading={isLoadingEstimate} />
                    {estimate && (
                      <motion.button
                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                        onClick={bookRide} disabled={isBooking}
                        className="w-full py-4 rounded-2xl font-bold text-lg mt-4 transition-all"
                        style={{ background: 'var(--accent-orange)', color: 'white' }}>
                        {isBooking ? 'Booking...' : `Book · $${estimate.totalFare.toFixed(2)}`}
                      </motion.button>
                    )}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          )}

          {/* SEARCHING */}
          {phase === 'searching_driver' && (
            <div className="text-center py-8">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="w-16 h-16 rounded-full border-4 mx-auto mb-4"
                style={{ borderColor: 'var(--accent-orange)', borderTopColor: 'transparent' }} />
              <h3 className="text-xl font-bold mb-2">Finding your driver</h3>
              <p style={{ color: 'var(--text-secondary)' }}>This usually takes under 60 seconds</p>
              <button onClick={cancelRide} className="mt-6 px-6 py-3 rounded-xl text-sm"
                style={{ border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
                Cancel
              </button>
            </div>
          )}

          {/* DRIVER FOUND / EN ROUTE */}
          {['driver_found', 'driver_arriving', 'in_progress'].includes(phase) && driver && (
            <DriverCard driver={driver} phase={phase} onCancel={phase === 'driver_found' ? cancelRide : undefined} />
          )}

          {/* COMPLETED */}
          {phase === 'completed' && (
            <ActiveRideOverlay rideId={rideId!} onDone={reset} />
          )}
        </div>
      </motion.div>
    </div>
  );
}
```

### 7.7 CabSelector Component — `src/components/ride/CabSelector.tsx`

```tsx
import { motion } from 'framer-motion';
import { useRideStore } from '../../store/rideStore';
import type { CabType } from '../../types';

const CAB_OPTIONS: { type: CabType; label: string; emoji: string; desc: string }[] = [
  { type: 'ECONOMY',  label: 'Economy',  emoji: '🚗', desc: '4 seats • Budget' },
  { type: 'COMFORT',  label: 'Comfort',  emoji: '🚙', desc: '4 seats • Premium' },
  { type: 'XL',       label: 'XL',       emoji: '🚐', desc: '6 seats • Spacious' },
  { type: 'PREMIUM',  label: 'Premium',  emoji: '🏎️', desc: '4 seats • Luxury' },
];

interface Props {
  estimate: any;
  isLoading: boolean;
}

export default function CabSelector({ estimate, isLoading }: Props) {
  const { selectedCabType, setCabType } = useRideStore();

  return (
    <div className="space-y-3 mt-4">
      <h3 className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Choose ride type</h3>
      {CAB_OPTIONS.map((cab, i) => {
        const isSelected = selectedCabType === cab.type;
        return (
          <motion.button
            key={cab.type}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setCabType(cab.type)}
            className="w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-left"
            style={{
              background: isSelected ? 'var(--accent-orange-dim)' : 'var(--bg-card)',
              border: `1px solid ${isSelected ? 'var(--border-active)' : 'var(--border)'}`,
            }}>
            <span className="text-3xl">{cab.emoji}</span>
            <div className="flex-1">
              <div className="font-bold">{cab.label}</div>
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{cab.desc}</div>
            </div>
            <div className="text-right">
              {isLoading ? (
                <div className="w-16 h-5 skeleton" />
              ) : estimate ? (
                <div className="font-bold mono" style={{ color: isSelected ? 'var(--accent-orange)' : 'var(--text-primary)' }}>
                  ${estimate.totalFare.toFixed(2)}
                </div>
              ) : null}
              <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {estimate?.durationText || '—'}
              </div>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
```

### 7.8 Driver Dashboard — `src/pages/Driver/DriverDashboardPage.tsx`

```tsx
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getSocket } from '../../hooks/useSocket';
import api from '../../api/axios';
import EarningsChart from '../../components/driver/EarningsChart';
import RideRequestModal from '../../components/driver/RideRequestModal';
import OnlineToggle from '../../components/driver/OnlineToggle';
import toast from 'react-hot-toast';

export default function DriverDashboardPage() {
  const [isOnline, setIsOnline] = useState(false);
  const [earnings, setEarnings] = useState<any>(null);
  const [pendingRequest, setPendingRequest] = useState<any>(null);
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('week');

  // Load earnings
  useEffect(() => {
    const load = async () => {
      const res = await api.get(`/drivers/earnings?period=${period}`);
      setEarnings(res.data.data);
    };
    load();
  }, [period]);

  // Listen for ride requests
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;
    
    socket.on('ride:request', (data) => {
      setPendingRequest(data);
      // Auto-dismiss after 30s
      setTimeout(() => setPendingRequest(null), 30000);
    });

    return () => { socket.off('ride:request'); };
  }, []);

  const toggleOnline = async () => {
    try {
      const newStatus = !isOnline;
      await api.patch('/drivers/status', { isOnline: newStatus });
      setIsOnline(newStatus);
      
      const socket = getSocket();
      socket?.emit(newStatus ? 'driver:online' : 'driver:offline');
      toast(newStatus ? 'You are now online 🟢' : 'You are offline', { duration: 2000 });
    } catch {
      toast.error('Failed to update status');
    }
  };

  const acceptRide = async (rideId: string) => {
    try {
      await api.post(`/rides/${rideId}/accept`);
      setPendingRequest(null);
      toast.success('Ride accepted!');
    } catch {
      toast.error('Failed to accept ride');
    }
  };

  const rejectRide = () => {
    setPendingRequest(null);
    toast('Ride declined', { duration: 1500 });
  };

  return (
    <div className="min-h-screen p-5" style={{ background: 'var(--bg-primary)' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-black">Dashboard</h1>
        <OnlineToggle isOnline={isOnline} onToggle={toggleOnline} />
      </div>

      {/* Status Banner */}
      <motion.div
        animate={{ borderColor: isOnline ? '#2ed573' : '#55556a' }}
        className="p-5 rounded-2xl mb-6 flex items-center gap-4"
        style={{ background: 'var(--bg-card)', border: '2px solid var(--border)' }}>
        <span className={`status-dot ${isOnline ? 'online' : 'offline'}`} style={{ width: 12, height: 12 }} />
        <div>
          <div className="font-bold">{isOnline ? 'You are online' : 'You are offline'}</div>
          <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {isOnline ? 'Accepting ride requests in your area' : 'Toggle online to start receiving requests'}
          </div>
        </div>
      </motion.div>

      {/* Quick Stats */}
      {earnings && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Rides', value: earnings.totalRides, suffix: '' },
            { label: 'Earned', value: `$${earnings.totalEarnings.toFixed(2)}`, suffix: '' },
            { label: 'Avg/ride', value: earnings.totalRides > 0 ? `$${(earnings.totalEarnings / earnings.totalRides).toFixed(2)}` : '$0', suffix: '' },
          ].map(stat => (
            <div key={stat.label} className="p-4 rounded-2xl text-center"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <div className="text-2xl font-black mono" style={{ color: 'var(--accent-orange)' }}>{stat.value}</div>
              <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Period Selector */}
      <div className="flex gap-2 mb-4">
        {(['day', 'week', 'month'] as const).map(p => (
          <button key={p} onClick={() => setPeriod(p)}
            className="px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all"
            style={{
              background: period === p ? 'var(--accent-orange)' : 'var(--bg-card)',
              color: period === p ? 'white' : 'var(--text-secondary)',
              border: period === p ? 'none' : '1px solid var(--border)',
            }}>
            {p === 'day' ? 'Today' : p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>

      {/* Earnings Chart */}
      {earnings && <EarningsChart data={earnings.earningsByDay} />}

      {/* Pending Ride Request Modal */}
      <AnimatePresence>
        {pendingRequest && (
          <RideRequestModal
            request={pendingRequest}
            onAccept={() => acceptRide(pendingRequest.rideId)}
            onReject={rejectRide}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
```

### 7.9 Earnings Chart — `src/components/driver/EarningsChart.tsx`

```tsx
import { useEffect, useRef } from 'react';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

interface Props {
  data: Record<string, number>;
}

export default function EarningsChart({ data }: Props) {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;
    
    if (chartInstance.current) chartInstance.current.destroy();

    const labels = Object.keys(data).slice(-7).map(d => {
      const date = new Date(d);
      return date.toLocaleDateString('en', { weekday: 'short' });
    });
    const values = Object.values(data).slice(-7);

    chartInstance.current = new Chart(chartRef.current, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Earnings ($)',
          data: values,
          backgroundColor: 'rgba(255, 107, 53, 0.25)',
          borderColor: '#ff6b35',
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#131320',
            borderColor: 'rgba(255,107,53,0.3)',
            borderWidth: 1,
            titleColor: '#f0f0f8',
            bodyColor: '#ff6b35',
            callbacks: {
              label: (ctx) => `$${Number(ctx.raw).toFixed(2)}`
            }
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { color: '#8888a8' }
          },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { color: '#8888a8', callback: (v) => `$${v}` }
          }
        }
      }
    });

    return () => { chartInstance.current?.destroy(); };
  }, [data]);

  return (
    <div className="p-5 rounded-2xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', height: 240 }}>
      <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--text-secondary)' }}>Earnings Overview</h3>
      <canvas ref={chartRef} style={{ height: '180px !important' }} />
    </div>
  );
}
```

### 7.10 App Router — `src/App.tsx`

```tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';
import { useAuthStore } from './store/authStore';
import { useSocket } from './hooks/useSocket';

import LandingPage from './pages/Landing/LandingPage';
import LoginPage from './pages/Auth/LoginPage';
import SignupPage from './pages/Auth/SignupPage';
import DashboardPage from './pages/Rider/DashboardPage';
import RideHistoryPage from './pages/Rider/RideHistoryPage';
import ProfilePage from './pages/Rider/ProfilePage';
import DriverDashboardPage from './pages/Driver/DriverDashboardPage';
import DriverEarningsPage from './pages/Driver/DriverEarningsPage';
import AdminDashboardPage from './pages/Admin/AdminDashboardPage';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30000, retry: 1 } }
});

function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function AppWithSocket() {
  useSocket(); // Initialize socket for authenticated users
  const { user } = useAuthStore();
  
  return (
    <AnimatePresence mode="wait">
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        
        {/* Rider routes */}
        <Route path="/dashboard" element={
          <ProtectedRoute roles={['RIDER']}>
            <DashboardPage />
          </ProtectedRoute>
        } />
        <Route path="/history" element={
          <ProtectedRoute roles={['RIDER']}>
            <RideHistoryPage />
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        } />
        
        {/* Driver routes */}
        <Route path="/driver" element={
          <ProtectedRoute roles={['DRIVER']}>
            <DriverDashboardPage />
          </ProtectedRoute>
        } />
        <Route path="/driver/earnings" element={
          <ProtectedRoute roles={['DRIVER']}>
            <DriverEarningsPage />
          </ProtectedRoute>
        } />
        
        {/* Admin routes */}
        <Route path="/admin" element={
          <ProtectedRoute roles={['ADMIN']}>
            <AdminDashboardPage />
          </ProtectedRoute>
        } />
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppWithSocket />
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              fontFamily: 'DM Sans, sans-serif',
            },
          }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
```

### 7.11 Ride Request Modal — `src/components/driver/RideRequestModal.tsx`

```tsx
import { motion } from 'framer-motion';
import { MapPin, Clock, DollarSign, Navigation } from 'lucide-react';
import { useState, useEffect } from 'react';

interface Props {
  request: {
    rideId: string;
    pickup: { address: string };
    dropoff: { address: string };
    rider: { name: string; rating: number; avatarUrl?: string };
    totalFare: number;
    estimatedDistance: number;
    estimatedDuration: number;
  };
  onAccept: () => void;
  onReject: () => void;
}

export default function RideRequestModal({ request, onAccept, onReject }: Props) {
  const [countdown, setCountdown] = useState(30);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) { onReject(); return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}>
      
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="w-full max-w-lg rounded-t-3xl p-6 pb-safe-bottom"
        style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
        
        {/* Countdown ring */}
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-xl font-black">New Ride Request</h3>
          <div className="relative w-12 h-12">
            <svg className="absolute inset-0 -rotate-90" viewBox="0 0 48 48">
              <circle cx="24" cy="24" r="20" fill="none" stroke="var(--border)" strokeWidth="4" />
              <circle cx="24" cy="24" r="20" fill="none" stroke="#ff6b35" strokeWidth="4"
                strokeDasharray={`${(countdown / 30) * 125.6} 125.6`}
                style={{ transition: 'stroke-dasharray 1s linear' }} />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold mono"
              style={{ color: 'var(--accent-orange)' }}>{countdown}</span>
          </div>
        </div>

        {/* Rider info */}
        <div className="flex items-center gap-3 mb-5 p-4 rounded-2xl"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <img src={request.rider.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${request.rider.name}`}
            className="w-12 h-12 rounded-full" />
          <div>
            <div className="font-bold">{request.rider.name}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>⭐ {request.rider.rating.toFixed(1)}</div>
          </div>
          <div className="ml-auto text-right">
            <div className="text-2xl font-black mono" style={{ color: 'var(--accent-orange)' }}>
              ${request.totalFare.toFixed(2)}
            </div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {request.estimatedDistance.toFixed(1)} km
            </div>
          </div>
        </div>

        {/* Locations */}
        <div className="space-y-3 mb-6">
          <div className="flex items-start gap-3">
            <MapPin size={16} className="mt-1 flex-shrink-0" style={{ color: 'var(--accent-green)' }} />
            <div>
              <div className="text-xs mb-0.5" style={{ color: 'var(--text-muted)' }}>Pickup</div>
              <div className="text-sm font-medium">{request.pickup.address}</div>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Navigation size={16} className="mt-1 flex-shrink-0" style={{ color: 'var(--accent-orange)' }} />
            <div>
              <div className="text-xs mb-0.5" style={{ color: 'var(--text-muted)' }}>Dropoff</div>
              <div className="text-sm font-medium">{request.dropoff.address}</div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={onReject}
            className="flex-1 py-4 rounded-2xl font-bold text-lg"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>
            Decline
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            whileHover={{ boxShadow: 'var(--shadow-orange)' }}
            onClick={onAccept}
            className="flex-2 flex-[2] py-4 rounded-2xl font-bold text-lg"
            style={{ background: 'var(--accent-orange)', color: 'white' }}>
            Accept Ride
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
```

---

## 8. Real-Time System

### Architecture Overview
```
Rider Client <--Socket.io--> Node.js Server <--Socket.io--> Driver Client
                                    |
                                  Redis
                              (pub/sub + location cache)
```

### Event Flow
```
RIDE BOOKING FLOW:
1. Rider confirms booking          → POST /api/rides
2. Server creates Ride (PENDING)   → Finds online drivers
3. Server emits ride:request       → To all matching drivers
4. Driver receives ride:request    → 30s countdown modal
5. Driver accepts                  → Server updates DB to ACCEPTED
6. Server emits ride:accepted      → To rider
7. Driver emits driver:location    → Every 3s via Socket
8. Server relays to rider          → rider:socket gets driver:location
9. Driver arrives → emits status   → ride:status_updated (DRIVER_ARRIVED)
10. Rider gets in → driver emits   → ride:status_updated (IN_PROGRESS)
11. Reach destination              → ride:status_updated (COMPLETED)
12. Payment intent created         → Rider pays via Stripe
13. Both get rating prompt         → Submit via API
```

---

## 9. Payment Integration

### Flow
```
1. Ride completes
2. Server creates Stripe PaymentIntent → returns clientSecret
3. Frontend shows Stripe Elements UI
4. Rider enters card → Stripe processes
5. Stripe calls /api/payments/webhook
6. Server marks Payment as COMPLETED
7. Driver earnings updated
```

### Stripe Elements Component — `src/components/payment/StripeForm.tsx`

```tsx
import { useState } from 'react';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { motion } from 'framer-motion';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const stripeAppearance = {
  theme: 'night' as const,
  variables: {
    colorPrimary: '#ff6b35',
    colorBackground: '#131320',
    colorText: '#f0f0f8',
    colorDanger: '#ff4757',
    fontFamily: 'DM Sans, sans-serif',
    borderRadius: '12px',
  }
};

function CheckoutForm({ amount, onSuccess }: { amount: number; onSuccess: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsProcessing(true);
    setError(null);

    const { error: stripeError } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: `${window.location.origin}/dashboard` },
      redirect: 'if_required',
    });

    if (stripeError) {
      setError(stripeError.message || 'Payment failed');
      setIsProcessing(false);
    } else {
      onSuccess();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="p-5 rounded-2xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <PaymentElement />
      </div>
      {error && (
        <p className="text-sm" style={{ color: 'var(--accent-coral)' }}>{error}</p>
      )}
      <motion.button
        type="submit"
        disabled={isProcessing || !stripe}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        className="w-full py-4 rounded-2xl font-bold text-lg"
        style={{ background: 'var(--accent-orange)', color: 'white', opacity: isProcessing ? 0.7 : 1 }}>
        {isProcessing ? 'Processing...' : `Pay $${amount.toFixed(2)}`}
      </motion.button>
    </form>
  );
}

export function StripeForm({ clientSecret, amount, onSuccess }: {
  clientSecret: string; amount: number; onSuccess: () => void;
}) {
  return (
    <Elements stripe={stripePromise} options={{ clientSecret, appearance: stripeAppearance }}>
      <CheckoutForm amount={amount} onSuccess={onSuccess} />
    </Elements>
  );
}
```

---

## 10. Maps & Routing

### Mapbox Map Style
Use style: `mapbox://styles/mapbox/dark-v11` for the dark theme.

### Custom Map Config
```typescript
// In DashboardPage.tsx map initialization
map.current = new mapboxgl.Map({
  container: mapContainer.current,
  style: 'mapbox://styles/mapbox/dark-v11',
  center: [userLng, userLat],
  zoom: 14,
  pitch: 45,
  bearing: -17.6,
  antialias: true,
});

// Add 3D buildings
map.current.on('load', () => {
  const layers = map.current!.getStyle().layers;
  const labelLayerId = layers.find(l => l.type === 'symbol' && (l.layout as any)?.['text-field'])?.id;

  map.current!.addLayer({
    id: '3d-buildings',
    source: 'composite',
    'source-layer': 'building',
    filter: ['==', 'extrude', 'true'],
    type: 'fill-extrusion',
    minzoom: 15,
    paint: {
      'fill-extrusion-color': '#1a1a2e',
      'fill-extrusion-height': ['get', 'height'],
      'fill-extrusion-base': ['get', 'min_height'],
      'fill-extrusion-opacity': 0.7,
    }
  }, labelLayerId);
});
```

---

## 11. Authentication System

### JWT Utility — `src/utils/jwt.ts`
```typescript
import jwt from 'jsonwebtoken';

export function generateAccessToken(payload: object): string {
  return jwt.sign(payload, process.env.JWT_SECRET!, {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m'
  });
}

export function generateRefreshToken(payload: object): string {
  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
  });
}

export function verifyAccessToken(token: string): object {
  return jwt.verify(token, process.env.JWT_SECRET!);
}

export function verifyRefreshToken(token: string): object {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET!);
}
```

### Auth Middleware — `src/middleware/auth.ts`
```typescript
import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { prisma } from '../config/database';
import { AppError } from '../utils/AppError';

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError('No token provided', 401);
    }
    
    const token = authHeader.split(' ')[1];
    const payload = verifyAccessToken(token) as { userId: string; role: string };
    
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, role: true, name: true, email: true, avatarUrl: true, rating: true,
                driverProfile: { select: { id: true, isOnline: true, isApproved: true } } }
    });
    
    if (!user) throw new AppError('User not found', 401);
    req.user = { userId: user.id, role: user.role, ...user };
    next();
  } catch (err: any) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('Token expired', 401));
    }
    next(err instanceof AppError ? err : new AppError('Invalid token', 401));
  }
}

export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!roles.includes(req.user!.role)) {
      return next(new AppError('Insufficient permissions', 403));
    }
    next();
  };
}
```

---

## 12. Admin Dashboard

### `src/pages/Admin/AdminDashboardPage.tsx`

```tsx
import { useEffect, useState } from 'react';
import { Chart, registerables } from 'chart.js';
import api from '../../api/axios';

Chart.register(...registerables);

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    api.get('/admin/stats').then(r => setStats(r.data.data));
  }, []);

  if (!stats) return <div className="p-8">Loading...</div>;

  return (
    <div className="min-h-screen p-8" style={{ background: 'var(--bg-primary)' }}>
      <h1 className="text-4xl font-black mb-8">Admin Dashboard</h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Rides', value: stats.totalRides },
          { label: 'Active Drivers', value: stats.activeDrivers },
          { label: 'Total Users', value: stats.totalUsers },
          { label: 'Revenue', value: `$${stats.totalRevenue?.toFixed(2)}` },
        ].map(kpi => (
          <div key={kpi.label} className="p-6 rounded-2xl"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
            <div className="text-3xl font-black mono mb-1" style={{ color: 'var(--accent-orange)' }}>{kpi.value}</div>
            <div className="text-sm" style={{ color: 'var(--text-muted)' }}>{kpi.label}</div>
          </div>
        ))}
      </div>

      {/* Rides Table */}
      <div className="rounded-2xl overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <div className="p-5 border-b" style={{ borderColor: 'var(--border)' }}>
          <h2 className="font-bold">Recent Rides</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: 'var(--bg-secondary)' }}>
                {['Ride ID', 'Rider', 'Driver', 'Status', 'Fare', 'Date'].map(h => (
                  <th key={h} className="text-left px-5 py-3 font-medium" style={{ color: 'var(--text-muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stats.recentRides?.map((ride: any) => (
                <tr key={ride.id} className="border-t" style={{ borderColor: 'var(--border)' }}>
                  <td className="px-5 py-3 mono text-xs" style={{ color: 'var(--text-muted)' }}>{ride.id.slice(0,8)}...</td>
                  <td className="px-5 py-3">{ride.rider?.name}</td>
                  <td className="px-5 py-3">{ride.driver?.user?.name || '—'}</td>
                  <td className="px-5 py-3">
                    <span className="px-3 py-1 rounded-full text-xs font-medium"
                      style={{
                        background: ride.status === 'COMPLETED' ? 'rgba(46,213,115,0.15)' : 'rgba(255,107,53,0.15)',
                        color: ride.status === 'COMPLETED' ? 'var(--accent-green)' : 'var(--accent-orange)',
                      }}>
                      {ride.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 mono">${ride.totalFare?.toFixed(2)}</td>
                  <td className="px-5 py-3" style={{ color: 'var(--text-muted)' }}>
                    {new Date(ride.requestedAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
```

### Admin Service — `src/modules/admin/admin.service.ts`
```typescript
import { prisma } from '../../config/database';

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
        }
      })
    ]);

    return {
      totalRides,
      totalUsers,
      activeDrivers,
      totalRevenue: revenueResult._sum.amount || 0,
      recentRides,
    };
  }
}
```

---

## 13. Docker Setup

### `docker-compose.yml`
```yaml
version: '3.9'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: ridex_db
      POSTGRES_USER: ridex_user
      POSTGRES_PASSWORD: ridex_pass
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ridex_user -d ridex_db"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=development
      - DATABASE_URL=postgresql://ridex_user:ridex_pass@postgres:5432/ridex_db
      - REDIS_URL=redis://redis:6379
    env_file:
      - .env
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    volumes:
      - ./backend:/app
      - /app/node_modules
    command: npm run dev

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "5173:5173"
    env_file:
      - .env
    volumes:
      - ./frontend:/app
      - /app/node_modules
    command: npm run dev

volumes:
  postgres_data:
  redis_data:
```

### `backend/Dockerfile`
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 5000
CMD ["npm", "run", "dev"]
```

### `frontend/Dockerfile`
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
```

---

## 14. Deployment Checklist

### Backend `package.json` (key scripts)
```json
{
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "db:migrate": "prisma migrate dev",
    "db:push": "prisma db push",
    "db:seed": "tsx prisma/seed.ts",
    "db:studio": "prisma studio"
  },
  "dependencies": {
    "@googlemaps/google-maps-services-js": "^3.4.0",
    "@mapbox/polyline": "^1.2.1",
    "@prisma/client": "^5.0.0",
    "bcryptjs": "^2.4.3",
    "cloudinary": "^1.41.3",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "envalid": "^8.0.0",
    "express": "^4.18.2",
    "express-rate-limit": "^7.0.0",
    "helmet": "^7.0.0",
    "ioredis": "^5.3.2",
    "jsonwebtoken": "^9.0.2",
    "morgan": "^1.10.0",
    "multer": "^1.4.5-lts.1",
    "prisma": "^5.0.0",
    "socket.io": "^4.7.2",
    "stripe": "^14.0.0",
    "winston": "^3.11.0",
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "@types/bcryptjs": "^2.4.6",
    "@types/cors": "^2.8.17",
    "@types/express": "^4.17.21",
    "@types/jsonwebtoken": "^9.0.5",
    "@types/morgan": "^1.9.9",
    "@types/multer": "^1.4.11",
    "@types/node": "^20.0.0",
    "tsx": "^4.0.0",
    "typescript": "^5.0.0"
  }
}
```

### Frontend `package.json` (key dependencies)
```json
{
  "dependencies": {
    "@mapbox/polyline": "^1.2.1",
    "@stripe/react-stripe-js": "^2.4.0",
    "@stripe/stripe-js": "^2.4.0",
    "@tanstack/react-query": "^5.13.4",
    "aos": "^2.3.4",
    "axios": "^1.6.2",
    "chart.js": "^4.4.1",
    "date-fns": "^3.0.6",
    "framer-motion": "^10.16.16",
    "gsap": "^3.12.4",
    "lenis": "^1.0.42",
    "lucide-react": "^0.303.0",
    "mapbox-gl": "^3.0.1",
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-hook-form": "^7.49.2",
    "react-hot-toast": "^2.4.1",
    "react-router-dom": "^6.21.1",
    "socket.io-client": "^4.7.2",
    "zustand": "^4.4.7",
    "zod": "^3.22.4",
    "@hookform/resolvers": "^3.3.4"
  },
  "devDependencies": {
    "@types/aos": "^3.0.7",
    "@types/mapbox-gl": "^3.1.0",
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.1",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.3.3",
    "vite": "^5.0.8"
  }
}
```

### Setup Commands (run in order)
```bash
# 1. Clone and install
cd ridex
cp .env.example .env
# Fill in .env values

# 2. Start infrastructure
docker-compose up -d postgres redis

# 3. Backend setup
cd backend
npm install
npx prisma migrate dev --name init
npx prisma db seed
npm run dev

# 4. Frontend setup (new terminal)
cd frontend
npm install
npm run dev
```

---

## 15. Codex Rules

> **You are a Senior Full-Stack Developer. Follow these rules absolutely.**

### Development Principles
1. **Never stop mid-task.** If you encounter an error, debug it and fix it yourself. Do not stop and ask.
2. **Make reasonable assumptions.** When requirements are ambiguous, pick the most pragmatic engineering choice, implement it, and document your decision with a comment.
3. **Think in modules.** Build one complete module at a time — don't scaffold all files with empty stubs.
4. **Type everything.** No `any` types unless absolutely unavoidable. TypeScript strictness: `"strict": true`.
5. **Handle all errors.** Every async operation wrapped in try/catch. Every API endpoint has proper error handling.
6. **Never hardcode secrets.** All secrets come from environment variables. Validate on startup.
7. **Build mobile-first.** All UI components must work on 375px viewport.
8. **Always run a build check.** After completing each module, verify it compiles without errors.
9. **Keep it real.** Use actual working Mapbox, Socket.io, and Stripe integrations — not mocks.
10. **Test the socket flows.** After building socket handlers, trace through each event and verify the emit/receive chain is correct.

### Code Quality Rules
- Write clean, self-documenting code with comments on non-obvious logic
- Use `asyncHandler` wrapper for all Express route handlers
- All Zod schemas live in `.schema.ts` files
- Service layer contains business logic — controllers only call services
- Never put business logic in route handlers
- Use Prisma transactions for multi-table operations
- Use Redis for all temporary/session data; PostgreSQL for persistent data

### If You Get Stuck
1. First, re-read this specification
2. Check TypeScript types carefully
3. Trace the data flow from client → server → DB → back
4. For Stripe issues: check webhook secret and raw body parser order
5. For Socket issues: check auth middleware and room naming conventions
6. For Mapbox issues: check token validity and style URL

### Final Verification Checklist
Before marking complete, verify:
- [ ] User can register and login as RIDER
- [ ] User can register and login as DRIVER
- [ ] Rider can set pickup + dropoff locations (with autocomplete)
- [ ] Rider sees price estimate for all cab types
- [ ] Rider books a ride and it broadcasts to drivers
- [ ] Driver sees ride request with countdown timer
- [ ] Driver accepts → rider sees driver info
- [ ] Driver location updates appear on rider's map in real-time
- [ ] Ride status progresses through all states
- [ ] Stripe payment form appears on ride completion
- [ ] Driver can toggle online/offline
- [ ] Driver can see earnings chart
- [ ] Admin can see stats and recent rides
- [ ] All pages are mobile-responsive
- [ ] No TypeScript errors in `tsc --noEmit`
- [ ] No unhandled promise rejections at runtime

---

*End of RideX Codex Specification. Build the complete application following this document. Ship it.*
