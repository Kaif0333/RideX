import { CreditCard } from 'lucide-react';
import { money } from '../../utils/formatters';

export function WalletDisplay({ amount }: { amount: number }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
      <CreditCard size={20} style={{ color: 'var(--accent-orange)' }} />
      <div>
        <div className="font-bold">{money(amount)}</div>
        <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Secure Stripe checkout</div>
      </div>
    </div>
  );
}
