import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getDriverEarnings } from '../../api/drivers.api';
import EarningsChart from '../../components/driver/EarningsChart';
import { Button } from '../../components/ui/Button';
import { money } from '../../utils/formatters';

export default function DriverEarningsPage() {
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('month');
  const { data, isLoading } = useQuery({ queryKey: ['driver-earnings-page', period], queryFn: () => getDriverEarnings(period) });

  return (
    <main className="min-h-screen px-5 py-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-6 text-3xl font-black">Earnings</h1>
        <div className="mb-4 flex gap-2">{(['day', 'week', 'month'] as const).map((value) => <Button key={value} variant={period === value ? 'primary' : 'secondary'} onClick={() => setPeriod(value)}>{value}</Button>)}</div>
        <div className="mb-6 rounded-2xl p-5" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Total</span>
          <strong className="block text-4xl">{isLoading ? '...' : money(data?.totalEarnings ?? 0)}</strong>
        </div>
        {data && <EarningsChart data={data.earningsByDay} />}
      </div>
    </main>
  );
}
