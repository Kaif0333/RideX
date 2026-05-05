import { useEffect, useState } from 'react';
import { Clock, MapPin, Navigation } from 'lucide-react';
import { motion } from 'framer-motion';
import type { RideRequest } from '../../types';
import { money } from '../../utils/formatters';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';

export default function RideRequestModal({ request, onAccept, onReject }: { request: RideRequest; onAccept: () => void; onReject: () => void }) {
  const [countdown, setCountdown] = useState(30);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCountdown((value) => {
        if (value <= 1) {
          onReject();
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [onReject]);

  return (
    <motion.div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div
        className="safe-bottom w-full max-w-lg rounded-t-3xl p-6"
        style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-xl font-black">New Ride Request</h3>
          <div className="flex items-center gap-2 mono" style={{ color: 'var(--accent-orange)' }}><Clock size={16} /> {countdown}s</div>
        </div>
        <div className="mb-5 flex items-center gap-3 rounded-2xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <Avatar name={request.rider.name} src={request.rider.avatarUrl} />
          <div className="min-w-0 flex-1">
            <div className="font-bold">{request.rider.name}</div>
            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>Rating {request.rider.rating.toFixed(1)}</div>
          </div>
          <div className="mono text-2xl font-black" style={{ color: 'var(--accent-orange)' }}>{money(request.totalFare)}</div>
        </div>
        <div className="mb-6 space-y-3 text-sm">
          <p className="flex items-start gap-3"><MapPin size={16} style={{ color: 'var(--accent-green)' }} /> {request.pickup.address}</p>
          <p className="flex items-start gap-3"><Navigation size={16} style={{ color: 'var(--accent-orange)' }} /> {request.dropoff.address}</p>
        </div>
        <div className="grid grid-cols-[1fr_2fr] gap-3">
          <Button variant="secondary" onClick={onReject}>Decline</Button>
          <Button onClick={onAccept}>Accept Ride</Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
