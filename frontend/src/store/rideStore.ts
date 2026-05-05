import { create } from 'zustand';
import type { CabType, Estimate, LocationPoint, Payment, RideDriver } from '../types';

export type RidePhase =
  | 'idle'
  | 'selecting_location'
  | 'viewing_estimate'
  | 'searching_driver'
  | 'driver_found'
  | 'driver_arriving'
  | 'in_progress'
  | 'completed'
  | 'payment'
  | 'rating';

interface RideState {
  phase: RidePhase;
  rideId: string | null;
  pickup: LocationPoint | null;
  dropoff: LocationPoint | null;
  selectedCabType: CabType;
  estimate: Estimate | null;
  driver: RideDriver | null;
  driverLocation: { lat: number; lng: number; heading?: number } | null;
  payment: { clientSecret: string; amount: number; payment?: Payment } | null;
  setPhase: (phase: RidePhase) => void;
  setPickup: (loc: LocationPoint | null) => void;
  setDropoff: (loc: LocationPoint | null) => void;
  setCabType: (type: CabType) => void;
  setEstimate: (estimate: Estimate | null) => void;
  setRideId: (id: string | null) => void;
  setDriver: (driver: RideDriver | null) => void;
  setDriverLocation: (loc: { lat: number; lng: number; heading?: number } | null) => void;
  setPayment: (payment: RideState['payment']) => void;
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
  payment: null,
  setPhase: (phase) => set({ phase }),
  setPickup: (pickup) => set({ pickup, phase: pickup ? 'selecting_location' : 'idle' }),
  setDropoff: (dropoff) => set({ dropoff, phase: dropoff ? 'selecting_location' : 'idle' }),
  setCabType: (selectedCabType) => set({ selectedCabType }),
  setEstimate: (estimate) => set({ estimate }),
  setRideId: (rideId) => set({ rideId }),
  setDriver: (driver) => set({ driver }),
  setDriverLocation: (driverLocation) => set({ driverLocation }),
  setPayment: (payment) => set({ payment, phase: payment ? 'payment' : 'completed' }),
  reset: () =>
    set({
      phase: 'idle',
      rideId: null,
      pickup: null,
      dropoff: null,
      estimate: null,
      driver: null,
      driverLocation: null,
      payment: null,
    }),
}));
