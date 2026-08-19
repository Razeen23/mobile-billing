'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@retail-pos/utils';

const navItems = [
  { href: '/dashboard', label: 'Home', icon: '🏠' },
  { href: '/billing', label: 'Bill', icon: '🧾' },
  { href: '/products', label: 'Products', icon: '📦' },
  { href: '/customers', label: 'Customers', icon: '👥' },
  { href: '/settings', label: 'Settings', icon: '⚙️' },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-50 border-t border-zinc-200 bg-white/95 backdrop-blur-md md:hidden">
      <div className="flex items-stretch justify-around">
        {navItems.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-medium transition-colors',
                active ? 'text-zinc-900' : 'text-zinc-400',
              )}
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
