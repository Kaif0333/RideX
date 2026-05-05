import type { RideStatus } from '../../types';
import { Badge } from '../ui/Badge';
import { rideStatusLabel } from '../../utils/formatters';

export function RideStatusBadge({ status }: { status: RideStatus }) {
  const tone = status === 'COMPLETED' ? 'green' : status === 'CANCELLED' ? 'red' : status === 'PENDING' ? 'orange' : 'blue';
  return <Badge tone={tone}>{rideStatusLabel(status)}</Badge>;
}
