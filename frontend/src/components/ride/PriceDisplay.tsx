import type { Estimate } from '../../types';
import { money } from '../../utils/formatters';

export function PriceDisplay({ estimate }: { estimate: Estimate }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="rounded-xl p-3" style={{ background: 'var(--bg-card)' }}><span className="block text-xs" style={{ color: 'var(--text-muted)' }}>Distance</span><strong>{estimate.distanceText}</strong></div>
      <div className="rounded-xl p-3" style={{ background: 'var(--bg-card)' }}><span className="block text-xs" style={{ color: 'var(--text-muted)' }}>ETA</span><strong>{estimate.durationText}</strong></div>
      <div className="rounded-xl p-3" style={{ background: 'var(--bg-card)' }}><span className="block text-xs" style={{ color: 'var(--text-muted)' }}>Fare</span><strong>{money(estimate.totalFare)}</strong></div>
    </div>
  );
}
