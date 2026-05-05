import { Car, LogOut, Menu } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { logout as logoutApi } from '../../api/auth.api';
import { Button } from '../ui/Button';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      await logoutApi();
    } finally {
      logout();
      navigate('/');
    }
  }

  return (
    <nav className="sticky top-0 z-40 border-b px-4 py-3 backdrop-blur" style={{ background: 'rgba(8,8,16,0.85)', borderColor: 'var(--border)' }}>
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: 'var(--accent-orange)' }}>
            <Car size={18} />
          </span>
          <span className="font-display text-xl font-bold">RideX</span>
        </Link>
        {isAuthenticated ? (
          <div className="flex items-center gap-2">
            <span className="hidden text-sm sm:inline" style={{ color: 'var(--text-secondary)' }}>{user?.name}</span>
            <Button variant="ghost" icon={<LogOut size={16} />} onClick={handleLogout}>Logout</Button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link className="rounded-xl px-4 py-2 text-sm" style={{ color: 'var(--text-secondary)' }} to="/login">Login</Link>
            <Link className="rounded-xl px-4 py-2 text-sm font-semibold" style={{ background: 'var(--accent-orange)', color: 'white' }} to="/signup">Sign up</Link>
          </div>
        )}
        <Menu className="hidden" />
      </div>
    </nav>
  );
}
