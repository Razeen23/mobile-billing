'use client';

import { Button } from '@retail-pos/ui';
import { useAuthStore } from '@/stores/auth-store';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const tenant = useAuthStore((s) => s.tenant);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <h1 className="text-2xl font-bold tracking-tight">Settings</h1>

      <section className="rounded-2xl border border-zinc-200 bg-white p-4">
        <h2 className="mb-3 font-semibold">Store</h2>
        <dl className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-zinc-500">Name</dt>
            <dd>{tenant?.name}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-500">GST</dt>
            <dd>{tenant?.gstNumber ?? '—'}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-500">Currency</dt>
            <dd>{tenant?.currency}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-500">Invoice Prefix</dt>
            <dd>{tenant?.invoicePrefix}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl border border-zinc-200 bg-white p-4">
        <h2 className="mb-3 font-semibold">Account</h2>
        <dl className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-zinc-500">Name</dt>
            <dd>{user?.name}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-500">Email</dt>
            <dd>{user?.email}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-zinc-500">Role</dt>
            <dd>{user?.role}</dd>
          </div>
        </dl>
      </section>

      <Button variant="danger" onClick={handleLogout} className="w-full md:w-auto">
        Sign Out
      </Button>
    </div>
  );
}
