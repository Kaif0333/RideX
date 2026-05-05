import { create } from 'zustand';
import type { RideRequest } from '../types';

interface DriverState {
  isOnline: boolean;
  pendingRequest: RideRequest | null;
  activeRideId: string | null;
  setOnline: (isOnline: boolean) => void;
  setPendingRequest: (request: RideRequest | null) => void;
  setActiveRideId: (rideId: string | null) => void;
}

export const useDriverStore = create<DriverState>((set) => ({
  isOnline: false,
  pendingRequest: null,
  activeRideId: null,
  setOnline: (isOnline) => set({ isOnline }),
  setPendingRequest: (pendingRequest) => set({ pendingRequest }),
  setActiveRideId: (activeRideId) => set({ activeRideId }),
}));
