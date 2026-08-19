import { cn } from '@retail-pos/utils';
import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export function Card({ children, className, onClick }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-sm',
        onClick && 'cursor-pointer transition-shadow hover:shadow-md active:scale-[0.99]',
        className,
      )}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {children}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  icon?: ReactNode;
  trend?: string;
}

export function StatCard({ label, value, icon, trend }: StatCardProps) {
  return (
    <Card className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-zinc-500">{label}</span>
        {icon && <span className="text-zinc-400">{icon}</span>}
      </div>
      <span className="text-2xl font-semibold tracking-tight text-zinc-900">{value}</span>
      {trend && <span className="text-xs text-emerald-600">{trend}</span>}
    </Card>
  );
}
