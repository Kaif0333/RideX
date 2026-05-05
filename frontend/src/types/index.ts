export type UserRole = 'RIDER' | 'DRIVER' | 'ADMIN';
export type CabType = 'ECONOMY' | 'COMFORT' | 'XL' | 'PREMIUM';
export type RideStatus = 'PENDING' | 'ACCEPTED' | 'DRIVER_ARRIVED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';

export interface DriverProfile {
  id: string;
  userId: string;
  licenseNumber: string;
  vehicleMake: string;
  vehicleModel: string;
  vehiclePlate: string;
  vehicleYear: number;
  cabType: CabType;
  vehicleColor: string;
  isOnline: boolean;
  isApproved: boolean;
  currentLat: number | null;
  currentLng: number | null;
  lastLocationAt: string | null;
  totalEarnings: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatarUrl: string | null;
  rating: number;
  isVerified?: boolean;
  driverProfile?: DriverProfile | null;
}

export interface LocationPoint {
  address: string;
  lat: number;
  lng: number;
}

export interface Estimate {
  distanceKm: number;
  durationMin: number;
  distanceText: string;
  durationText: string;
  polyline: string;
  baseFare: number;
  distanceFare: number;
  surgeFactor: number;
  totalFare: number;
}

export interface RideDriver {
  id: string;
  name: string;
  phone: string;
  avatarUrl: string | null;
  rating: number;
  vehicleMake: string;
  vehicleModel: string;
  vehiclePlate: string;
  vehicleColor: string;
  currentLat: number | null;
  currentLng: number | null;
}

export interface Ride {
  id: string;
  riderId: string;
  driverId: string | null;
  status: RideStatus;
  cabType: CabType;
  pickupAddress: string;
  pickupLat: number;
  pickupLng: number;
  dropoffAddress: string;
  dropoffLat: number;
  dropoffLng: number;
  estimatedDistance: number;
  estimatedDuration: number;
  baseFare: number;
  distanceFare: number;
  surgeFactor: number;
  totalFare: number;
  actualFare: number | null;
  requestedAt: string;
  acceptedAt: string | null;
  completedAt: string | null;
  payment?: Payment | null;
  rider?: Pick<User, 'id' | 'name' | 'phone' | 'avatarUrl' | 'rating'>;
  driver?: (DriverProfile & { user: Pick<User, 'id' | 'name' | 'phone' | 'avatarUrl' | 'rating'> }) | null;
}

export interface Payment {
  id: string;
  rideId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  stripePaymentIntentId: string | null;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

export interface RideRequest {
  rideId: string;
  pickup: LocationPoint;
  dropoff: LocationPoint;
  rider: Pick<User, 'id' | 'name' | 'phone' | 'avatarUrl' | 'rating'>;
  totalFare: number;
  estimatedDistance: number;
  estimatedDuration: number;
}

export interface EarningsSummary {
  totalEarnings: number;
  totalRides: number;
  earningsByDay: Record<string, number>;
}
