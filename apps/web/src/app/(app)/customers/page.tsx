'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@retail-pos/ui';
import { debounce } from '@retail-pos/utils';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import type { ApiResponse, Customer, PaginatedResponse } from '@retail-pos/types';

export default function CustomersPage() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['customers', search],
    queryFn: () =>
      api<ApiResponse<PaginatedResponse<Customer>>>(
        `/customers?search=${encodeURIComponent(search)}&limit=50`,
        { token: accessToken! },
      ),
    enabled: !!accessToken,
  });

  const debouncedSearch = debounce((value: string) => setSearch(value), 300);

  return (
    <div className="flex flex-col gap-4 p-4 md:p-6">
      <h1 className="text-2xl font-bold tracking-tight">Customers</h1>
      <Input placeholder="Search by name or phone..." onChange={(e) => debouncedSearch(e.target.value)} />

      <div className="flex flex-col gap-2">
        {isLoading && <p className="text-zinc-500">Loading...</p>}
        {data?.data.data.map((customer) => (
          <div key={customer.id} className="rounded-2xl border border-zinc-200 bg-white p-4">
            <p className="font-medium">{customer.name}</p>
            <p className="text-sm text-zinc-500">{customer.phone ?? customer.email ?? '—'}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
