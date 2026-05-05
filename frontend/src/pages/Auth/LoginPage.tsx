import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { login } from '../../api/auth.api';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

const schema = z.object({ email: z.string().email(), password: z.string().min(1) });
type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { email: 'rider@ridex.local', password: 'Password123' } });

  async function onSubmit(values: FormValues) {
    setLoading(true);
    try {
      const result = await login(values);
      setAuth(result.user, result.accessToken, result.refreshToken);
      toast.success('Welcome back');
      navigate(result.user.role === 'DRIVER' ? '/driver' : result.user.role === 'ADMIN' ? '/admin' : '/dashboard');
    } catch {
      toast.error('Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-5">
      <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} className="w-full max-w-md rounded-2xl p-6" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
        <h1 className="mb-2 text-3xl font-black">Log in</h1>
        <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>Use seeded accounts or your own registered profile.</p>
        <div className="space-y-4">
          <Input label="Email" type="email" {...register('email')} error={errors.email?.message} />
          <Input label="Password" type="password" {...register('password')} error={errors.password?.message} />
          <Button className="w-full" disabled={loading}>{loading ? 'Logging in...' : 'Log in'}</Button>
        </div>
        <p className="mt-5 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>No account? <Link to="/signup" style={{ color: 'var(--accent-orange)' }}>Create one</Link></p>
      </form>
    </main>
  );
}
