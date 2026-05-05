import { useRideStore } from '../store/rideStore';

export function useRideStatus() {
  return useRideStore((state) => ({
    phase: state.phase,
    rideId: state.rideId,
    driver: state.driver,
    payment: state.payment,
  }));
}
