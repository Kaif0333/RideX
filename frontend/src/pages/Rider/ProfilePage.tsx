import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { me } from '../../api/auth.api';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export default function ProfilePage() {
  const setUser = useAuthStore((state) => state.setUser);
  const { data: user, refetch } = useQuery({ queryKey: ['profile'], queryFn: me });
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  async function save() {
    try {
      const res = await api.patch('/users/me', { name: name || undefined, phone: phone || undefined });
      const updated = res.data.data;
      setUser(updated);
      await refetch();
      toast.success('Profile updated');
    } catch {
      toast.error('Profile update failed');
    }
  }

  return (
    <main className="min-h-screen px-5 py-8">
      <div className="mx-auto max-w-xl rounded-2xl p-6" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
        <h1 className="mb-2 text-3xl font-black">Profile</h1>
        <p className="mb-6" style={{ color: 'var(--text-secondary)' }}>{user?.email}</p>
        <div className="space-y-4">
          <Input label="Name" placeholder={user?.name} value={name} onChange={(event) => setName(event.target.value)} />
          <Input label="Phone" placeholder={user?.phone} value={phone} onChange={(event) => setPhone(event.target.value)} />
          <Button className="w-full" onClick={() => void save()}>Save changes</Button>
        </div>
      </div>
    </main>
  );
}
