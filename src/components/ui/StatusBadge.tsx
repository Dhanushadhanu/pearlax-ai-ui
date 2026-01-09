import { cn } from '@/lib/utils';
import { LineStatus, BatchStatus, ProductStatus, UserStatus } from '@/types';

type AllStatus = LineStatus | BatchStatus | ProductStatus | UserStatus;

interface StatusBadgeProps {
  status: AllStatus;
  size?: 'sm' | 'md';
}

const statusStyles: Record<AllStatus, string> = {
  // Line statuses
  running: 'bg-success/15 text-success border-success/30',
  idle: 'bg-warning/15 text-warning border-warning/30',
  maintenance: 'bg-info/15 text-info border-info/30',
  stopped: 'bg-destructive/15 text-destructive border-destructive/30',
  
  // Batch statuses
  planned: 'bg-muted text-muted-foreground border-border',
  paused: 'bg-warning/15 text-warning border-warning/30',
  completed: 'bg-success/15 text-success border-success/30',
  cancelled: 'bg-destructive/15 text-destructive border-destructive/30',
  
  // Product statuses
  active: 'bg-success/15 text-success border-success/30',
  inactive: 'bg-muted text-muted-foreground border-border',
  discontinued: 'bg-destructive/15 text-destructive border-destructive/30',
  
  // User statuses
  suspended: 'bg-warning/15 text-warning border-warning/30',
};

const sizeStyles = {
  sm: 'text-[10px] px-1.5 py-0.5',
  md: 'text-xs px-2 py-1',
};

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full border capitalize',
        statusStyles[status],
        sizeStyles[size]
      )}
    >
      {status}
    </span>
  );
}
