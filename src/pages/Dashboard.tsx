import { 
  Factory, 
  Package, 
  AlertTriangle, 
  TrendingUp,
  Activity,
  Clock
} from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { StatCard } from '@/components/dashboard/StatCard';
import { LineStatusCard } from '@/components/dashboard/LineStatusCard';
import { DefectChart } from '@/components/dashboard/DefectChart';
import { ProductionChart } from '@/components/dashboard/ProductionChart';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { mockLines, mockBatches, mockDefectData, mockProductionTrends } from '@/data/mockData';
import { ProductionLine, Batch } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Dashboard() {
  const [lines] = useLocalStorage<ProductionLine[]>('qms-lines', mockLines);
  const [batches] = useLocalStorage<Batch[]>('qms-batches', mockBatches);

  // Calculate stats
  const activeLines = lines.filter(l => l.status === 'running').length;
  const runningBatches = batches.filter(b => b.status === 'running').length;
  const totalProduction = batches
    .filter(b => b.status === 'running' || b.status === 'completed')
    .reduce((sum, b) => sum + b.actualQuantity, 0);
  const defectRate = 1.2; // Mock value
  const oee = 87.5; // Mock OEE value

  const recentBatches = [...batches]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Real-time production overview and quality metrics"
      />

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Production"
          value={totalProduction.toLocaleString()}
          subtitle="Units today"
          icon={Package}
          trend={{ value: 12, isPositive: true }}
          variant="blue"
        />
        <StatCard
          title="Active Lines"
          value={`${activeLines}/${lines.length}`}
          subtitle="Currently running"
          icon={Factory}
          variant="green"
        />
        <StatCard
          title="Defect Rate"
          value={`${defectRate}%`}
          subtitle="Below threshold"
          icon={AlertTriangle}
          trend={{ value: 0.3, isPositive: false }}
          variant="red"
        />
        <StatCard
          title="OEE"
          value={`${oee}%`}
          subtitle="Overall equipment effectiveness"
          icon={TrendingUp}
          trend={{ value: 2.1, isPositive: true }}
          variant="yellow"
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Production Trend (7 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ProductionChart data={mockProductionTrends} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Defect Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <DefectChart data={mockDefectData} />
          </CardContent>
        </Card>
      </div>

      {/* Lines Status & Recent Batches */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Line Status Grid */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Factory className="h-5 w-5 text-primary" />
                Line Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {lines.map(line => (
                  <LineStatusCard key={line.id} line={line} />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Batches */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              Recent Batches
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentBatches.map(batch => (
                <div
                  key={batch.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-sm truncate">{batch.id}</p>
                    <p className="text-xs text-muted-foreground">
                      {batch.actualQuantity.toLocaleString()} / {batch.targetQuantity.toLocaleString()}
                    </p>
                  </div>
                  <StatusBadge status={batch.status} size="sm" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
