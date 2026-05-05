import { MapPin, Navigation } from 'lucide-react';
import type { Ride } from '../../types';
import { money, shortDate } from '../../utils/formatters';
import { RideStatusBadge } from './RideStatusBadge';

export function RideCard({ ride }: { ride: Ride }) {
  return (
    <article className="rounded-2xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <RideStatusBadge status={ride.status} />
        <span className="mono font-bold">{money(ride.actualFare ?? ride.totalFare)}</span>
      </div>
      <div className="space-y-2 text-sm">
        <p className="flex gap-2"><MapPin size={16} style={{ color: 'var(--accent-green)' }} /> {ride.pickupAddress}</p>
        <p className="flex gap-2"><Navigation size={16} style={{ color: 'var(--accent-orange)' }} /> {ride.dropoffAddress}</p>
      </div>
      <p className="mt-3 text-xs" style={{ color: 'var(--text-muted)' }}>{shortDate(ride.requestedAt)}</p>
    </article>
  );
}
