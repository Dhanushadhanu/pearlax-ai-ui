import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'blue' | 'green' | 'red' | 'yellow';
}

const variantClasses = {
  blue: 'stat-card-blue',
  green: 'stat-card-green',
  red: 'stat-card-red',
  yellow: 'stat-card-yellow',
};

const iconColorClasses = {
  blue: 'text-primary bg-primary/10',
  green: 'text-success bg-success/10',
  red: 'text-destructive bg-destructive/10',
  yellow: 'text-warning bg-warning/10',
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = 'blue',
}: StatCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border p-4 md:p-6 transition-all duration-300 hover:shadow-lg',
        variantClasses[variant]
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-2xl md:text-3xl font-bold">{value}</h3>
            {trend && (
              <span
                className={cn(
                  'text-sm font-medium',
                  trend.isPositive ? 'text-success' : 'text-destructive'
                )}
              >
                {trend.isPositive ? '+' : ''}
                {trend.value}%
              </span>
            )}
          </div>
          {subtitle && (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <div className={cn('rounded-lg p-2.5', iconColorClasses[variant])}>
          <Icon className="h-5 w-5 md:h-6 md:w-6" />
        </div>
      </div>
    </div>
  );
}
