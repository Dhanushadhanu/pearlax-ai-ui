import { useState } from 'react';
import { Download, Calendar, Filter, TrendingUp, BarChart3, PieChart } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ProductionChart } from '@/components/dashboard/ProductionChart';
import { DefectChart } from '@/components/dashboard/DefectChart';
import { mockProductionTrends, mockDefectData, mockLines, mockBatches } from '@/data/mockData';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useToast } from '@/hooks/use-toast';
import { ProductionLine, Batch } from '@/types';

export default function Reports() {
  const [startDate, setStartDate] = useState('2025-01-01');
  const [endDate, setEndDate] = useState('2025-01-07');
  const [selectedLine, setSelectedLine] = useState<string>('all');
  const [selectedShift, setSelectedShift] = useState<string>('all');
  const [reportPeriod, setReportPeriod] = useState<string>('daily');
  
  const [lines] = useLocalStorage<ProductionLine[]>('qms-lines', mockLines);
  const [batches] = useLocalStorage<Batch[]>('qms-batches', mockBatches);
  const { toast } = useToast();

  // Calculate summary stats
  const totalProduction = batches.reduce((sum, b) => sum + b.actualQuantity, 0);
  const completedBatches = batches.filter(b => b.status === 'completed').length;
  const avgQuality = 98.7;
  const totalDefects = mockDefectData.reduce((sum, d) => sum + d.count, 0);

  const handleExportPDF = () => {
    toast({
      title: 'Export Started',
      description: 'Your report is being generated. It will download shortly.',
    });
    // In a real app, this would trigger PDF generation
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Generate and analyze production reports"
        actions={
          <Button onClick={handleExportPDF} className=" bg-blue-600 hover:bg-blue-700 gap-2">
            <Download className="h-4 w-4" />
            Export XL
          </Button>
        }
      />

      {/* Filters */}
      <Card>
        {/* <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Filter className="h-5 w-5" />
            Report Filters
          </CardTitle>
        </CardHeader> */}
        <CardHeader>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>End Date</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Production Line</Label>
              <Select value={selectedLine} onValueChange={setSelectedLine}>
                <SelectTrigger>
                  <SelectValue placeholder="Select line" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Lines</SelectItem>
                  {lines.map(line => (
                    <SelectItem key={line.id} value={line.id}>{line.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Shift</Label>
              <Select value={selectedShift} onValueChange={setSelectedShift}>
                <SelectTrigger>
                  <SelectValue placeholder="Select shift" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Shifts</SelectItem>
                  <SelectItem value="morning">Morning</SelectItem>
                  <SelectItem value="evening">Evening</SelectItem>
                  <SelectItem value="night">Night</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Period</Label>
              <Select value={reportPeriod} onValueChange={setReportPeriod}>
                <SelectTrigger>
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="hourly">Hourly</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="stat-card-blue">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Production</p>
                <p className="text-2xl font-bold">{totalProduction.toLocaleString()}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-primary opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card className="stat-card-green">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed Batches</p>
                <p className="text-2xl font-bold">{completedBatches}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-success opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card className="stat-card-yellow">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Quality Rate</p>
                <p className="text-2xl font-bold">{avgQuality}%</p>
              </div>
              <PieChart className="h-8 w-8 text-warning opacity-80" />
            </div>
          </CardContent>
        </Card>
        <Card className="stat-card-red">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Defects</p>
                <p className="text-2xl font-bold">{totalDefects}</p>
              </div>
              <Calendar className="h-8 w-8 text-destructive opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Production Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ProductionChart data={mockProductionTrends} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Defect Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <DefectChart data={mockDefectData} />
          </CardContent>
        </Card>
      </div>

      {/* Report Types */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardContent className="p-6 text-center">
            <BarChart3 className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="font-semibold mb-2">Line Performance</h3>
            <p className="text-sm text-muted-foreground">
              Compare performance across production lines
            </p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardContent className="p-6 text-center">
            <TrendingUp className="h-12 w-12 text-success mx-auto mb-4" />
            <h3 className="font-semibold mb-2">Operator Performance</h3>
            <p className="text-sm text-muted-foreground">
              Analyze productivity by operator and shift
            </p>
          </CardContent>
        </Card>
        <Card className="cursor-pointer hover:shadow-lg transition-shadow">
          <CardContent className="p-6 text-center">
            <PieChart className="h-12 w-12 text-warning mx-auto mb-4" />
            <h3 className="font-semibold mb-2">Quality Analysis</h3>
            <p className="text-sm text-muted-foreground">
              Deep dive into defect patterns and trends
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
