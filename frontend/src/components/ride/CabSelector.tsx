import { Car, Crown, Users, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import { useRideStore } from '../../store/rideStore';
import type { CabType, Estimate } from '../../types';
import { money } from '../../utils/formatters';
import { Skeleton } from '../ui/Skeleton';

const CAB_OPTIONS: Array<{ type: CabType; label: string; desc: string; icon: typeof Car }> = [
  { type: 'ECONOMY', label: 'Economy', desc: '4 seats, budget', icon: Car },
  { type: 'COMFORT', label: 'Comfort', desc: '4 seats, premium feel', icon: Zap },
  { type: 'XL', label: 'XL', desc: '6 seats, spacious', icon: Users },
  { type: 'PREMIUM', label: 'Premium', desc: 'Luxury vehicles', icon: Crown },
];

export default function CabSelector({ estimate, isLoading }: { estimate: Estimate | null; isLoading: boolean }) {
  const { selectedCabType, setCabType } = useRideStore();

  return (
    <div className="mt-4 space-y-3">
      <h3 className="text-sm font-semibold" style={{ color: 'var(--text-secondary)' }}>Choose ride type</h3>
      {CAB_OPTIONS.map((cab, index) => {
        const Icon = cab.icon;
        const isSelected = selectedCabType === cab.type;
        return (
          <motion.button
            key={cab.type}
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.04 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setCabType(cab.type)}
            className="grid w-full grid-cols-[44px_1fr_auto] items-center gap-3 rounded-2xl p-4 text-left transition"
            style={{ background: isSelected ? 'var(--accent-orange-dim)' : 'var(--bg-card)', border: `1px solid ${isSelected ? 'var(--border-active)' : 'var(--border)'}` }}
          >
            <span className="grid h-11 w-11 place-items-center rounded-xl" style={{ background: 'rgba(255,255,255,0.05)' }}><Icon size={20} /></span>
            <span>
              <span className="block font-bold">{cab.label}</span>
              <span className="block text-xs" style={{ color: 'var(--text-muted)' }}>{cab.desc}</span>
            </span>
            <span className="text-right">
              {isLoading ? <Skeleton className="h-5 w-16" /> : estimate ? <span className="mono font-bold">{money(estimate.totalFare)}</span> : null}
              <span className="block text-xs" style={{ color: 'var(--text-muted)' }}>{estimate?.durationText ?? 'Select route'}</span>
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
