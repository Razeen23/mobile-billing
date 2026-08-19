'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@retail-pos/utils';
import { useAuthStore } from '@/stores/auth-store';
import { useAppStore } from '@/stores/app-store';

const sidebarItems = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/billing', label: 'New Bill' },
  { href: '/products', label: 'Products' },
  { href: '/customers', label: 'Customers' },
  { href: '/suppliers', label: 'Suppliers' },
  { href: '/reports', label: 'Reports' },
  { href: '/expenses', label: 'Expenses' },
  { href: '/settings', label: 'Settings' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const tenant = useAuthStore((s) => s.tenant);
  const isOnline = useAppStore((s) => s.isOnline);

  return (
    <div className="flex min-h-screen">
      <aside className="hidden w-64 flex-col border-r border-zinc-200 bg-white md:flex">
        <div className="border-b border-zinc-200 p-5">
          <p className="text-lg font-semibold tracking-tight">Retail POS</p>
          <p className="text-sm text-zinc-500">{tenant?.name}</p>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3">
          {sidebarItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                pathname.startsWith(item.href)
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-600 hover:bg-zinc-100',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="safe-top sticky top-0 z-40 flex items-center justify-between border-b border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur-md md:px-6">
          <div className="md:hidden">
            <p className="font-semibold">{tenant?.name}</p>
          </div>
          <div className="flex items-center gap-2">
            {!isOnline && (
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
                Offline
              </span>
            )}
          </div>
        </header>

        <main className="flex-1 pb-20 md:pb-6">{children}</main>
      </div>
    </div>
  );
}
