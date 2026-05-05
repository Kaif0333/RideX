import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { getRideHistory } from '../../api/rides.api';
import { RideCard } from '../../components/ride/RideCard';
import { Button } from '../../components/ui/Button';

export default function RideHistoryPage() {
  const { data, isLoading, isError } = useQuery({ queryKey: ['ride-history'], queryFn: getRideHistory });

  return (
    <main className="min-h-screen px-5 py-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-black">Ride history</h1>
          <Link to="/dashboard"><Button variant="secondary">Book ride</Button></Link>
        </div>
        {isLoading && <div className="skeleton h-32 w-full" />}
        {isError && <p style={{ color: 'var(--accent-coral)' }}>Could not load ride history.</p>}
        {data?.rides.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No rides yet.</p>}
        <div className="space-y-4">{data?.rides.map((ride) => <RideCard key={ride.id} ride={ride} />)}</div>
      </div>
    </main>
  );
}
