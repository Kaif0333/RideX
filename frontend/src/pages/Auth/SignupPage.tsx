import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { register as registerUser } from '../../api/auth.api';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import type { CabType } from '../../types';
import type { RegisterPayload } from '../../api/auth.api';

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10),
  password: z.string().min(8),
  role: z.enum(['RIDER', 'DRIVER']),
  licenseNumber: z.string().optional(),
  vehicleMake: z.string().optional(),
  vehicleModel: z.string().optional(),
  vehiclePlate: z.string().optional(),
  vehicleYear: z.coerce.number().optional(),
  cabType: z.enum(['ECONOMY', 'COMFORT', 'XL', 'PREMIUM']).optional(),
  vehicleColor: z.string().optional(),
});
type FormValues = z.infer<typeof schema>;

export default function SignupPage() {
  const [params] = useSearchParams();
  const initialRole = useMemo(() => (params.get('role') === 'DRIVER' ? 'DRIVER' : 'RIDER'), [params]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { role: initialRole, cabType: 'ECONOMY', password: 'Password123' },
  });
  const role = watch('role');

  async function onSubmit(values: FormValues) {
    setLoading(true);
    try {
      const payload: RegisterPayload = {
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
        role: values.role,
      };
      if (values.role === 'DRIVER') {
        if (values.licenseNumber !== undefined) payload.licenseNumber = values.licenseNumber;
        if (values.vehicleMake !== undefined) payload.vehicleMake = values.vehicleMake;
        if (values.vehicleModel !== undefined) payload.vehicleModel = values.vehicleModel;
        if (values.vehiclePlate !== undefined) payload.vehiclePlate = values.vehiclePlate;
        if (values.vehicleYear !== undefined) payload.vehicleYear = values.vehicleYear;
        if (values.cabType !== undefined) payload.cabType = values.cabType as CabType;
        if (values.vehicleColor !== undefined) payload.vehicleColor = values.vehicleColor;
      }
      const result = await registerUser(payload);
      setAuth(result.user, result.accessToken, result.refreshToken);
      toast.success(role === 'DRIVER' ? 'Driver profile created for approval' : 'Account created');
      navigate(result.user.role === 'DRIVER' ? '/driver' : '/dashboard');
    } catch {
      toast.error('Signup failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-5 py-10">
      <form onSubmit={(event) => void handleSubmit(onSubmit)(event)} className="w-full max-w-2xl rounded-2xl p-6" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
        <h1 className="mb-5 text-3xl font-black">Create account</h1>
        <div className="mb-5 grid grid-cols-2 gap-2">
          <label className="rounded-xl p-3" style={{ background: role === 'RIDER' ? 'var(--accent-orange-dim)' : 'var(--bg-card)', border: '1px solid var(--border)' }}><input type="radio" value="RIDER" {...register('role')} /> Rider</label>
          <label className="rounded-xl p-3" style={{ background: role === 'DRIVER' ? 'var(--accent-orange-dim)' : 'var(--bg-card)', border: '1px solid var(--border)' }}><input type="radio" value="DRIVER" {...register('role')} /> Driver</label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Name" {...register('name')} error={errors.name?.message} />
          <Input label="Phone" {...register('phone')} error={errors.phone?.message} />
          <Input label="Email" type="email" {...register('email')} error={errors.email?.message} />
          <Input label="Password" type="password" {...register('password')} error={errors.password?.message} />
          {role === 'DRIVER' && (
            <>
              <Input label="License number" {...register('licenseNumber')} />
              <Input label="Vehicle plate" {...register('vehiclePlate')} />
              <Input label="Vehicle make" {...register('vehicleMake')} />
              <Input label="Vehicle model" {...register('vehicleModel')} />
              <Input label="Vehicle year" type="number" {...register('vehicleYear')} />
              <Input label="Vehicle color" {...register('vehicleColor')} />
              <label className="block">
                <span className="mb-2 block text-sm" style={{ color: 'var(--text-secondary)' }}>Cab type</span>
                <select className="w-full rounded-xl border px-4 py-3" style={{ background: 'var(--bg-card)', borderColor: 'var(--border)' }} {...register('cabType')}>
                  <option value="ECONOMY">Economy</option>
                  <option value="COMFORT">Comfort</option>
                  <option value="XL">XL</option>
                  <option value="PREMIUM">Premium</option>
                </select>
              </label>
            </>
          )}
        </div>
        <Button className="mt-5 w-full" disabled={loading}>{loading ? 'Creating...' : 'Create account'}</Button>
        <p className="mt-5 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>Already have an account? <Link to="/login" style={{ color: 'var(--accent-orange)' }}>Log in</Link></p>
      </form>
    </main>
  );
}
