import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';
import type { ReactNode } from 'react';
import { useAuthStore } from './store/authStore';
import { useSocket } from './hooks/useSocket';
import type { UserRole } from './types';
import LandingPage from './pages/Landing/LandingPage';
import LoginPage from './pages/Auth/LoginPage';
import SignupPage from './pages/Auth/SignupPage';
import DashboardPage from './pages/Rider/DashboardPage';
import BookingPage from './pages/Rider/BookingPage';
import ActiveRidePage from './pages/Rider/ActiveRidePage';
import RideHistoryPage from './pages/Rider/RideHistoryPage';
import ProfilePage from './pages/Rider/ProfilePage';
import DriverDashboardPage from './pages/Driver/DriverDashboardPage';
import DriverActivePage from './pages/Driver/DriverActivePage';
import DriverEarningsPage from './pages/Driver/DriverEarningsPage';
import AdminDashboardPage from './pages/Admin/AdminDashboardPage';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30000, retry: 1 } },
});

function ProtectedRoute({ children, roles }: { children: ReactNode; roles?: UserRole[] }) {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  useSocket();
  return (
    <AnimatePresence mode="wait">
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/dashboard" element={<ProtectedRoute roles={['RIDER']}><DashboardPage /></ProtectedRoute>} />
        <Route path="/booking" element={<ProtectedRoute roles={['RIDER']}><BookingPage /></ProtectedRoute>} />
        <Route path="/active-ride" element={<ProtectedRoute roles={['RIDER']}><ActiveRidePage /></ProtectedRoute>} />
        <Route path="/history" element={<ProtectedRoute roles={['RIDER']}><RideHistoryPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/driver" element={<ProtectedRoute roles={['DRIVER']}><DriverDashboardPage /></ProtectedRoute>} />
        <Route path="/driver/active" element={<ProtectedRoute roles={['DRIVER']}><DriverActivePage /></ProtectedRoute>} />
        <Route path="/driver/earnings" element={<ProtectedRoute roles={['DRIVER']}><DriverEarningsPage /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboardPage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              fontFamily: 'DM Sans, sans-serif',
            },
          }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
