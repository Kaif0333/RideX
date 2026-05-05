import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { approveDriver, getAdminStats, listAdminUsers } from '../../api/admin.api';
import { Button } from '../../components/ui/Button';
import { RideStatusBadge } from '../../components/ride/RideStatusBadge';
import { money, shortDate } from '../../utils/formatters';

export default function AdminDashboardPage() {
  const queryClient = useQueryClient();
  const statsQuery = useQuery({ queryKey: ['admin-stats'], queryFn: getAdminStats });
  const usersQuery = useQuery({ queryKey: ['admin-users'], queryFn: listAdminUsers });
  const approveMutation = useMutation({
    mutationFn: ({ driverId, isApproved }: { driverId: string; isApproved: boolean }) => approveDriver(driverId, isApproved),
    onSuccess: async () => {
      await Promise.all([queryClient.invalidateQueries({ queryKey: ['admin-users'] }), queryClient.invalidateQueries({ queryKey: ['admin-stats'] })]);
    },
  });

  const stats = statsQuery.data;
  const drivers = usersQuery.data?.users.filter((user) => user.role === 'DRIVER' && user.driverProfile) ?? [];

  return (
    <main className="min-h-screen px-5 py-8" style={{ background: 'var(--bg-primary)' }}>
      <div className="mx-auto max-w-6xl">
        <h1 className="mb-6 text-3xl font-black">Admin dashboard</h1>
        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            ['Total rides', stats?.totalRides ?? 0],
            ['Active drivers', stats?.activeDrivers ?? 0],
            ['Total users', stats?.totalUsers ?? 0],
            ['Revenue', money(stats?.totalRevenue ?? 0)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl p-5" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
              <div className="mono text-2xl font-black" style={{ color: 'var(--accent-orange)' }}>{value}</div>
              <div className="text-sm" style={{ color: 'var(--text-muted)' }}>{label}</div>
            </div>
          ))}
        </div>
        <section className="mb-8 rounded-2xl p-5" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
          <h2 className="mb-4 text-xl font-bold">Driver approvals</h2>
          <div className="space-y-3">
            {drivers.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No driver profiles yet.</p>}
            {drivers.map((driverUser) => (
              <div key={driverUser.id} className="flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between" style={{ background: 'var(--bg-card)' }}>
                <div>
                  <div className="font-bold">{driverUser.name}</div>
                  <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>{driverUser.driverProfile?.vehiclePlate} - {driverUser.driverProfile?.cabType}</div>
                </div>
                <Button variant={driverUser.driverProfile?.isApproved ? 'secondary' : 'primary'} onClick={() => driverUser.driverProfile && approveMutation.mutate({ driverId: driverUser.driverProfile.id, isApproved: !driverUser.driverProfile.isApproved })}>
                  {driverUser.driverProfile?.isApproved ? 'Revoke' : 'Approve'}
                </Button>
              </div>
            ))}
          </div>
        </section>
        <section className="overflow-hidden rounded-2xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
          <div className="border-b p-5" style={{ borderColor: 'var(--border)' }}><h2 className="font-bold">Recent rides</h2></div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr style={{ background: 'var(--bg-secondary)' }}>{['Ride', 'Rider', 'Driver', 'Status', 'Fare', 'Date'].map((header) => <th key={header} className="px-5 py-3 text-left font-medium" style={{ color: 'var(--text-muted)' }}>{header}</th>)}</tr></thead>
              <tbody>
                {stats?.recentRides.map((ride) => (
                  <tr key={ride.id} className="border-t" style={{ borderColor: 'var(--border)' }}>
                    <td className="mono px-5 py-3 text-xs">{ride.id.slice(0, 8)}</td>
                    <td className="px-5 py-3">{ride.rider?.name ?? '-'}</td>
                    <td className="px-5 py-3">{ride.driver?.user.name ?? '-'}</td>
                    <td className="px-5 py-3"><RideStatusBadge status={ride.status} /></td>
                    <td className="mono px-5 py-3">{money(ride.totalFare)}</td>
                    <td className="px-5 py-3" style={{ color: 'var(--text-muted)' }}>{shortDate(ride.requestedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
