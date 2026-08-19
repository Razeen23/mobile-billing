'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { StatCard } from '@retail-pos/ui';
import { formatCurrency } from '@retail-pos/utils';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import type { ApiResponse, DashboardStats } from '@retail-pos/types';

export default function DashboardPage() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const tenant = useAuthStore((s) => s.tenant);

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () =>
      api<ApiResponse<DashboardStats>>('/dashboard/stats', {
        token: accessToken!,
      }),
    enabled: !!accessToken,
  });

  const stats = data?.data;

  const quickActions = [
    { href: '/billing', label: 'New Bill', desc: 'Start billing', color: 'bg-zinc-900 text-white' },
    { href: '/products', label: 'Products', desc: 'Manage inventory', color: 'bg-white border border-zinc-200' },
    { href: '/customers', label: 'Customers', desc: 'View customers', color: 'bg-white border border-zinc-200' },
    { href: '/reports', label: 'Reports', desc: 'Sales insights', color: 'bg-white border border-zinc-200' },
  ];

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-zinc-500">Welcome back to {tenant?.name}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Today's Sales"
          value={isLoading ? '...' : formatCurrency(stats?.todaySales ?? 0, tenant?.currency)}
        />
        <StatCard label="Today's Orders" value={isLoading ? '...' : String(stats?.todayOrders ?? 0)} />
        <StatCard label="Pending Bills" value={isLoading ? '...' : String(stats?.pendingBills ?? 0)} />
        <StatCard label="Low Stock" value={isLoading ? '...' : String(stats?.lowStockCount ?? 0)} />
      </div>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className={`flex flex-col gap-1 rounded-2xl p-4 transition-transform active:scale-[0.98] ${action.color}`}
            >
              <span className="font-semibold">{action.label}</span>
              <span className="text-sm opacity-70">{action.desc}</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
          Recent Transactions
        </h2>
        <div className="flex flex-col gap-2">
          {stats?.recentTransactions?.length ? (
            stats.recentTransactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-white p-4"
              >
                <div>
                  <p className="font-medium">{tx.invoiceNumber}</p>
                  <p className="text-sm text-zinc-500">
                    {new Date(tx.createdAt).toLocaleString()}
                  </p>
                </div>
                <p className="font-semibold">
                  {formatCurrency(tx.grandTotal, tenant?.currency)}
                </p>
              </div>
            ))
          ) : (
            <p className="rounded-2xl border border-dashed border-zinc-200 p-8 text-center text-zinc-500">
              No transactions yet. Create your first bill!
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
