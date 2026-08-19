'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Input } from '@retail-pos/ui';
import { formatCurrency, debounce } from '@retail-pos/utils';
import { api } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import type { ApiResponse, PaginatedResponse, Product } from '@retail-pos/types';

export default function ProductsPage() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const tenant = useAuthStore((s) => s.tenant);
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['products-list', search],
    queryFn: () =>
      api<ApiResponse<PaginatedResponse<Product>>>(
        `/inventory/products?search=${encodeURIComponent(search)}&limit=50`,
        { token: accessToken! },
      ),
    enabled: !!accessToken,
  });

  const debouncedSearch = debounce((value: string) => setSearch(value), 300);

  return (
    <div className="flex flex-col gap-4 p-4 md:p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Products</h1>
      </div>

      <Input
        placeholder="Search by name, SKU, or barcode..."
        onChange={(e) => debouncedSearch(e.target.value)}
      />

      <div className="flex flex-col gap-2">
        {isLoading && <p className="text-zinc-500">Loading products...</p>}
        {data?.data.data.map((product) => (
          <div
            key={product.id}
            className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-white p-4"
          >
            <div>
              <p className="font-medium">{product.name}</p>
              <p className="text-sm text-zinc-500">
                {product.barcode ?? product.sku ?? '—'} · Stock: {product.stock}
              </p>
            </div>
            <div className="text-right">
              <p className="font-semibold">
                {formatCurrency(Number(product.sellingPrice), tenant?.currency)}
              </p>
              {Number(product.stock) <= Number(product.minStock) && (
                <p className="text-xs text-amber-600">Low stock</p>
              )}
            </div>
          </div>
        ))}
        {!isLoading && !data?.data.data.length && (
          <p className="rounded-2xl border border-dashed border-zinc-200 p-8 text-center text-zinc-500">
            No products found
          </p>
        )}
      </div>
    </div>
  );
}
