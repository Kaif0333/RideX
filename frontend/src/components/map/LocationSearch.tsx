import { useMemo, useState } from 'react';
import { MapPin, Navigation, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { geocode } from '../../api/maps.api';
import { useRideStore } from '../../store/rideStore';
import { Button } from '../ui/Button';

export default function LocationSearch() {
  const { pickup, dropoff, setPickup, setDropoff } = useRideStore();
  const [pickupText, setPickupText] = useState(pickup?.address ?? '');
  const [dropoffText, setDropoffText] = useState(dropoff?.address ?? '');
  const [loading, setLoading] = useState<'pickup' | 'dropoff' | null>(null);
  const canResolve = useMemo(() => pickupText.trim().length > 2 || dropoffText.trim().length > 2, [dropoffText, pickupText]);

  async function resolve(kind: 'pickup' | 'dropoff') {
    const text = kind === 'pickup' ? pickupText.trim() : dropoffText.trim();
    if (text.length < 2) return;
    setLoading(kind);
    try {
      const result = await geocode(text);
      if (kind === 'pickup') setPickup(result);
      else setDropoff(result);
    } catch {
      toast.error('Location lookup failed. Check the Google Maps key and address.');
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="space-y-3">
      <div className="rounded-2xl p-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <label className="flex items-center gap-3">
          <MapPin size={18} style={{ color: 'var(--accent-green)' }} />
          <input value={pickupText} onChange={(event) => setPickupText(event.target.value)} placeholder="Pickup address" className="min-w-0 flex-1 bg-transparent py-2 outline-none" />
          <button aria-label="Resolve pickup" onClick={() => void resolve('pickup')} disabled={loading === 'pickup'}><Search size={18} /></button>
        </label>
      </div>
      <div className="rounded-2xl p-3" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
        <label className="flex items-center gap-3">
          <Navigation size={18} style={{ color: 'var(--accent-orange)' }} />
          <input value={dropoffText} onChange={(event) => setDropoffText(event.target.value)} placeholder="Dropoff address" className="min-w-0 flex-1 bg-transparent py-2 outline-none" />
          <button aria-label="Resolve dropoff" onClick={() => void resolve('dropoff')} disabled={loading === 'dropoff'}><Search size={18} /></button>
        </label>
      </div>
      {canResolve && (
        <Button className="w-full" variant="secondary" onClick={() => { void resolve('pickup'); void resolve('dropoff'); }}>
          Resolve locations
        </Button>
      )}
    </div>
  );
}
