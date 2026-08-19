'use client';

import { useCallback, useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Button, Input } from '@retail-pos/ui';
import { formatCurrency, debounce } from '@retail-pos/utils';
import { api } from '@/lib/api';
import { getProductByBarcode, saveOfflineInvoice } from '@/lib/offline-db';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';
import { useAppStore } from '@/stores/app-store';
import { PaymentMethod as PaymentMethodEnum, InvoiceStatus, SyncStatus, type ApiResponse, type PaginatedResponse, type Product } from '@retail-pos/types';

export default function BillingPage() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const tenant = useAuthStore((s) => s.tenant);
  const isOnline = useAppStore((s) => s.isOnline);

  const items = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const paymentMethod = useCartStore((s) => s.paymentMethod);
  const setPaymentMethod = useCartStore((s) => s.setPaymentMethod);
  const discount = useCartStore((s) => s.discount);
  const clear = useCartStore((s) => s.clear);
  const getTotals = useCartStore((s) => s.getTotals);

  const [search, setSearch] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const barcodeRef = useRef<HTMLInputElement>(null);
  const totals = getTotals();

  const { data: productsData, isFetching } = useQuery({
    queryKey: ['products', search],
    queryFn: () =>
      api<ApiResponse<PaginatedResponse<Product>>>(
        `/inventory/products?search=${encodeURIComponent(search)}&limit=20`,
        { token: accessToken! },
      ),
    enabled: !!accessToken && search.length >= 2,
  });

  const addProductToCart = useCallback(
    (product: Product) => {
      addItem({
        productId: product.id,
        productName: product.name,
        barcode: product.barcode,
        quantity: 1,
        unitPrice: Number(product.sellingPrice),
        gstRate: Number(product.gstRate),
      });
      setSearch('');
      barcodeRef.current?.focus();
    },
    [addItem],
  );

  const handleBarcodeScan = useCallback(
    async (barcode: string) => {
      const code = barcode.trim();
      if (!code) return;

      if (isOnline && accessToken) {
        try {
          const res = await api<ApiResponse<Product>>(
            `/inventory/products/barcode/${encodeURIComponent(code)}`,
            { token: accessToken },
          );
          addProductToCart(res.data);
          setBarcodeInput('');
          return;
        } catch {
          // fall through to offline lookup
        }
      }

      if (tenant) {
        const cached = await getProductByBarcode(tenant.id, code);
        if (cached) {
          addProductToCart(cached);
          setBarcodeInput('');
          return;
        }
      }

      alert('Product not found');
      setBarcodeInput('');
    },
    [accessToken, addProductToCart, isOnline, tenant],
  );

  const debouncedSearch = useCallback(
    debounce((value: string) => setSearch(value), 200),
    [],
  );

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        items: items.map((i) => ({
          productId: i.productId,
          productName: i.productName,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          gstRate: i.gstRate,
          discount: i.discount,
          total: i.total,
        })),
        subtotal: totals.subtotal,
        discount,
        taxAmount: totals.taxAmount,
        grandTotal: totals.grandTotal,
        paymentMethod,
      };

      if (isOnline && accessToken) {
        return api('/billing/invoices', {
          method: 'POST',
          token: accessToken,
          body: JSON.stringify(payload),
        });
      }

      const localInvoice = {
        id: crypto.randomUUID(),
        tenantId: tenant!.id,
        invoiceNumber: `OFF-${Date.now()}`,
        items: payload.items.map((i) => ({ ...i, id: crypto.randomUUID() })),
        subtotal: totals.subtotal,
        discount,
        taxAmount: totals.taxAmount,
        grandTotal: totals.grandTotal,
        paymentMethod,
        status: InvoiceStatus.PENDING_SYNC,
        syncStatus: SyncStatus.PENDING,
        createdById: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await saveOfflineInvoice(localInvoice);
      return { success: true, data: localInvoice };
    },
    onSuccess: () => {
      clear();
      alert(isOnline ? 'Invoice created!' : 'Saved offline — will sync when online');
      barcodeRef.current?.focus();
    },
  });

  const paymentMethods = [
    PaymentMethodEnum.CASH,
    PaymentMethodEnum.UPI,
    PaymentMethodEnum.CARD,
    PaymentMethodEnum.CREDIT,
  ];

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col gap-4 p-4 md:h-[calc(100vh-4rem)] md:flex-row md:p-6">
      {/* Product search panel */}
      <div className="flex flex-1 flex-col gap-3 md:max-w-xl">
        <h1 className="text-xl font-bold tracking-tight">New Bill</h1>

        <div className="flex gap-2">
          <Input
            ref={barcodeRef}
            placeholder="Scan barcode or type SKU..."
            value={barcodeInput}
            onChange={(e) => setBarcodeInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleBarcodeScan(barcodeInput);
              }
            }}
            className="flex-1"
            autoFocus
          />
          <Button
            size="lg"
            onClick={() => handleBarcodeScan(barcodeInput)}
            className="shrink-0"
          >
            Scan
          </Button>
        </div>

        <Input
          placeholder="Search products by name..."
          onChange={(e) => debouncedSearch(e.target.value)}
        />

        <div className="flex-1 overflow-y-auto rounded-2xl border border-zinc-200 bg-white">
          {isFetching && <p className="p-4 text-sm text-zinc-500">Searching...</p>}
          {productsData?.data.data.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => addProductToCart(product)}
              className="flex w-full items-center justify-between border-b border-zinc-100 p-4 text-left transition-colors last:border-0 active:bg-zinc-50"
            >
              <div>
                <p className="font-medium">{product.name}</p>
                <p className="text-sm text-zinc-500">
                  {product.barcode ?? product.sku ?? '—'} · Stock: {product.stock}
                </p>
              </div>
              <p className="font-semibold">
                {formatCurrency(Number(product.sellingPrice), tenant?.currency)}
              </p>
            </button>
          ))}
          {!search && (
            <p className="p-8 text-center text-sm text-zinc-400">
              Scan a barcode or search for products
            </p>
          )}
        </div>
      </div>

      {/* Cart panel */}
      <div className="flex w-full flex-col rounded-2xl border border-zinc-200 bg-white md:w-96">
        <div className="border-b border-zinc-200 p-4">
          <h2 className="font-semibold">Cart ({items.length})</h2>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {items.length === 0 ? (
            <p className="p-6 text-center text-sm text-zinc-400">Cart is empty</p>
          ) : (
            items.map((item) => (
              <div key={item.productId} className="flex items-center gap-2 rounded-xl p-2">
                <div className="flex-1">
                  <p className="text-sm font-medium">{item.productName}</p>
                  <p className="text-xs text-zinc-500">
                    {formatCurrency(item.unitPrice, tenant?.currency)} × {item.quantity}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-100 text-lg font-medium"
                  >
                    −
                  </button>
                  <span className="w-6 text-center text-sm">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-100 text-lg font-medium"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.productId)}
                  className="px-2 text-red-500"
                >
                  ×
                </button>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-zinc-200 p-4">
          <div className="mb-3 flex flex-col gap-1 text-sm">
            <div className="flex justify-between">
              <span className="text-zinc-500">Subtotal</span>
              <span>{formatCurrency(totals.subtotal, tenant?.currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500">GST</span>
              <span>{formatCurrency(totals.taxAmount, tenant?.currency)}</span>
            </div>
            <div className="flex justify-between text-base font-semibold">
              <span>Total</span>
              <span>{formatCurrency(totals.grandTotal, tenant?.currency)}</span>
            </div>
          </div>

          <div className="mb-3 flex gap-2">
            {paymentMethods.map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => setPaymentMethod(method)}
                className={`flex-1 rounded-xl py-2 text-xs font-medium ${
                  paymentMethod === method
                    ? 'bg-zinc-900 text-white'
                    : 'bg-zinc-100 text-zinc-600'
                }`}
              >
                {method}
              </button>
            ))}
          </div>

          <Button
            size="xl"
            className="w-full"
            disabled={items.length === 0}
            loading={checkoutMutation.isPending}
            onClick={() => checkoutMutation.mutate()}
          >
            Generate Invoice
          </Button>
        </div>
      </div>
    </div>
  );
}
