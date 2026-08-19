'use client';

import { AuthGuard } from '@/components/auth-guard';
import { AppShell } from '@/components/app-shell';
import { BottomNav } from '@/components/bottom-nav';
import { OnlineStatusListener } from '@/components/online-status';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <OnlineStatusListener />
      <AppShell>{children}</AppShell>
      <BottomNav />
    </AuthGuard>
  );
}
