'use client';

import { useQuery } from '@tanstack/react-query';
import { formatCurrency } from '@retail-pos/utils';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';

export default function ReportsPage() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const tenant = useAuthStore((s) => s.tenant);

  const { data, isLoading } = useQuery({
    queryKey: ['sales-report'],
    queryFn: () =>
      api<{
        data: {
          totalSales: number;
          totalTax: number;
          orderCount: number;
        };
      }>('/reports/sales', { token: accessToken! }),
    enabled: !!accessToken,
  });

  const report = data?.data;

  return (
    <div className="flex flex-col gap-4 p-4 md:p-6">
      <h1 className="text-2xl font-bold tracking-tight">Reports</h1>

      {isLoading ? (
        <p className="text-zinc-500">Loading report...</p>
      ) : (
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <p className="text-sm text-zinc-500">Total Sales</p>
            <p className="text-2xl font-semibold">
              {formatCurrency(report?.totalSales ?? 0, tenant?.currency)}
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <p className="text-sm text-zinc-500">Orders</p>
            <p className="text-2xl font-semibold">{report?.orderCount ?? 0}</p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-4">
            <p className="text-sm text-zinc-500">Total Tax</p>
            <p className="text-2xl font-semibold">
              {formatCurrency(report?.totalTax ?? 0, tenant?.currency)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
