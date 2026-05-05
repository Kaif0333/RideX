import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { acceptRide, updateRideStatus } from '../../api/rides.api';
import { getDriverEarnings, getDriverProfile, setDriverStatus } from '../../api/drivers.api';
import { getSocket, useSocket } from '../../hooks/useSocket';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useDriverStore } from '../../store/driverStore';
import OnlineToggle from '../../components/driver/OnlineToggle';
import RideRequestModal from '../../components/driver/RideRequestModal';
import EarningsChart from '../../components/driver/EarningsChart';
import { Button } from '../../components/ui/Button';
import { money } from '../../utils/formatters';

export default function DriverDashboardPage() {
  useSocket();
  const { location, request } = useGeolocation(true);
  const { isOnline, pendingRequest, activeRideId, setOnline, setPendingRequest, setActiveRideId } = useDriverStore();
  const [period, setPeriod] = useState<'day' | 'week' | 'month'>('week');
  const profileQuery = useQuery({ queryKey: ['driver-profile'], queryFn: getDriverProfile });
  const earningsQuery = useQuery({ queryKey: ['driver-earnings', period], queryFn: () => getDriverEarnings(period) });

  useEffect(() => {
    if (profileQuery.data) setOnline(profileQuery.data.isOnline);
  }, [profileQuery.data, setOnline]);

  useEffect(() => {
    if (!isOnline || !location) return;
    const emit = () => getSocket()?.emit('driver:location', location);
    emit();
    const id = window.setInterval(emit, 3000);
    return () => window.clearInterval(id);
  }, [isOnline, location]);

  const toggleOnline = useCallback(async () => {
    try {
      request();
      const next = !isOnline;
      const payload: { isOnline: boolean; lat?: number; lng?: number } = { isOnline: next };
      if (location) {
        payload.lat = location.lat;
        payload.lng = location.lng;
      }
      const updated = await setDriverStatus(payload);
      setOnline(updated.isOnline);
      getSocket()?.emit(updated.isOnline ? 'driver:online' : 'driver:offline');
      toast.success(updated.isOnline ? 'You are online' : 'You are offline');
    } catch {
      toast.error('Status update failed. Drivers must be approved before going online.');
    }
  }, [isOnline, location?.lat, location?.lng, request, setOnline]);

  async function handleAccept(rideId: string) {
    try {
      await acceptRide(rideId);
      setActiveRideId(rideId);
      setPendingRequest(null);
      toast.success('Ride accepted');
    } catch {
      toast.error('Ride is no longer available');
    }
  }

  async function advance(status: 'DRIVER_ARRIVED' | 'IN_PROGRESS' | 'COMPLETED') {
    if (!activeRideId) return;
    try {
      await updateRideStatus(activeRideId, status);
      toast.success(`Status updated: ${status}`);
      if (status === 'COMPLETED') {
        setActiveRideId(null);
        await earningsQuery.refetch();
      }
    } catch {
      toast.error('Status update failed');
    }
  }

  const earnings = earningsQuery.data;

  return (
    <main className="min-h-screen px-5 py-6" style={{ background: 'var(--bg-primary)' }}>
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black">Driver dashboard</h1>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{profileQuery.data?.isApproved ? 'Approved for rides' : 'Awaiting admin approval'}</p>
          </div>
          <OnlineToggle isOnline={isOnline} onToggle={() => void toggleOnline()} disabled={!profileQuery.data?.isApproved} />
        </div>
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}><span className="text-xs" style={{ color: 'var(--text-muted)' }}>Rides</span><strong className="block text-2xl">{earnings?.totalRides ?? 0}</strong></div>
          <div className="rounded-2xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}><span className="text-xs" style={{ color: 'var(--text-muted)' }}>Earned</span><strong className="block text-2xl">{money(earnings?.totalEarnings ?? 0)}</strong></div>
          <div className="rounded-2xl p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}><span className="text-xs" style={{ color: 'var(--text-muted)' }}>Cab</span><strong className="block text-2xl">{profileQuery.data?.cabType ?? '-'}</strong></div>
        </div>
        <div className="mb-4 flex gap-2">
          {(['day', 'week', 'month'] as const).map((value) => <Button key={value} variant={period === value ? 'primary' : 'secondary'} onClick={() => setPeriod(value)}>{value}</Button>)}
          <Link to="/driver/earnings"><Button variant="ghost">Details</Button></Link>
        </div>
        {earnings && <EarningsChart data={earnings.earningsByDay} />}
        {activeRideId && (
          <section className="mt-6 rounded-2xl p-5" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
            <h2 className="mb-4 text-xl font-black">Active ride</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <Button onClick={() => void advance('DRIVER_ARRIVED')}>Arrived</Button>
              <Button onClick={() => void advance('IN_PROGRESS')}>Start ride</Button>
              <Button onClick={() => void advance('COMPLETED')}>Complete</Button>
            </div>
          </section>
        )}
      </div>
      <AnimatePresence>{pendingRequest && <RideRequestModal request={pendingRequest} onAccept={() => void handleAccept(pendingRequest.rideId)} onReject={() => setPendingRequest(null)} />}</AnimatePresence>
    </main>
  );
}
