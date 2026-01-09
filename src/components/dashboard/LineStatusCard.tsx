import { Activity, Pause, Wrench, StopCircle } from 'lucide-react';
import { ProductionLine, LineStatus } from '@/types';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';

interface LineStatusCardProps {
  line: ProductionLine;
}

const statusConfig: Record<LineStatus, { 
  label: string; 
  icon: typeof Activity; 
  className: string;
  bgClass: string;
}> = {
  running: { 
    label: 'Running', 
    icon: Activity, 
    className: 'text-success',
    bgClass: 'bg-success/10 border-success/30',
  },
  idle: { 
    label: 'Idle', 
    icon: Pause, 
    className: 'text-warning',
    bgClass: 'bg-warning/10 border-warning/30',
  },
};

export function LineStatusCard({ line }: LineStatusCardProps) {
  const config = statusConfig[line.status];
  const Icon = config.icon;
  const utilizationPercent = Math.round((line.speed * 60 / line.capacity) * 100);

  return (
    <div className={cn(
      'rounded-xl border p-4 transition-all duration-200 hover:shadow-md',
      config.bgClass
    )}>
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold truncate">{line.name}</h4>
        <div className={cn('flex items-center gap-1.5', config.className)}>
          <Icon className="h-4 w-4" />
          <span className="text-xs font-medium">{config.label}</span>
        </div>
      </div>
      
      <div className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Speed</span>
          <span className="font-medium font-mono">{line.speed} ppm</span>
        </div>
        
        <div>
          <div className="flex justify-between text-sm mb-1.5">
            <span className="text-muted-foreground">Utilization</span>
            <span className="font-medium">{utilizationPercent}%</span>
          </div>
          <Progress value={utilizationPercent} className="h-2" />
        </div>
        
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Location</span>
          <span className="text-xs truncate max-w-[120px]">{line.location}</span>
        </div>
      </div>
    </div>
  );
}
