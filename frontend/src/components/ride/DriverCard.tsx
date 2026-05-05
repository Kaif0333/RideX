import { Car, Phone, Star, X } from 'lucide-react';
import type { RideDriver } from '../../types';
import type { RidePhase } from '../../store/rideStore';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Avatar';

export default function DriverCard({ driver, phase, onCancel }: { driver: RideDriver; phase: RidePhase; onCancel?: (() => void | Promise<void>) | undefined }) {
  const statusText = phase === 'driver_arriving' ? 'Driver has arrived' : phase === 'in_progress' ? 'Ride in progress' : 'Driver is on the way';
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Avatar name={driver.name} src={driver.avatarUrl} size={56} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-xl font-black">{driver.name}</h3>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{statusText}</p>
        </div>
        <div className="flex items-center gap-1 text-sm"><Star size={16} style={{ color: 'var(--accent-orange)' }} /> {driver.rating.toFixed(1)}</div>
      </div>
      <div className="grid grid-cols-[44px_1fr] gap-3 rounded-2xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <span className="grid h-11 w-11 place-items-center rounded-xl" style={{ background: 'var(--accent-orange-dim)' }}><Car size={20} /></span>
        <div>
          <div className="font-bold">{driver.vehicleColor} {driver.vehicleMake} {driver.vehicleModel}</div>
          <div className="mono text-sm" style={{ color: 'var(--text-secondary)' }}>{driver.vehiclePlate}</div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <a href={`tel:${driver.phone}`} className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}><Phone size={16} /> Call</a>
        {onCancel ? <Button variant="danger" icon={<X size={16} />} onClick={onCancel}>Cancel</Button> : <Button variant="secondary" disabled>Synced live</Button>}
      </div>
    </div>
  );
}
