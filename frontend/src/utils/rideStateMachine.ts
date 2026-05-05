import type { RidePhase } from '../store/rideStore';
import type { RideStatus } from '../types';

export function phaseForRideStatus(status: RideStatus): RidePhase {
  if (status === 'ACCEPTED') return 'driver_found';
  if (status === 'DRIVER_ARRIVED') return 'driver_arriving';
  if (status === 'IN_PROGRESS') return 'in_progress';
  if (status === 'COMPLETED') return 'completed';
  return 'searching_driver';
}
