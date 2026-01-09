import { useState, useEffect, useRef } from 'react';
import { Plus, Pencil, Eye, Search, Play, Pause, CheckCircle, XCircle, AlertCircle, Calendar, Menu, MoreVertical, Filter } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { RightDrawer } from '@/components/layout/RightDrawer';
import { BatchForm } from '@/components/forms/BatchForm';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useToast } from '@/hooks/use-toast';
import { mockBatches, mockProducts, mockLines } from '@/data/mockData';
import { Batch, Product, ProductionLine } from '@/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

type DrawerMode = 'create' | 'edit' | 'view' | null;

// Counter component for Quality Threshold with animation
const CounterUp = ({ value }: { value: number }) => {
  const [count, setCount] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const elementRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!hasAnimated) {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            let start = 0;
            const end = value;
            const duration = 1000; // 1 second
            const increment = Math.ceil(end / (duration / 16)); // 60fps
            
            const timer = setInterval(() => {
              start += increment;
              if (start >= end) {
                start = end;
                clearInterval(timer);
              }
              setCount(start);
            }, 16);

            setHasAnimated(true);
            observer.disconnect();
          }
        },
        { threshold: 0.1 }
      );

      if (elementRef.current) {
        observer.observe(elementRef.current);
      }

      return () => observer.disconnect();
    }
  }, [value, hasAnimated]);

  return (
    <span ref={elementRef} className="font-bold text-base sm:text-lg">
      {count}
    </span>
  );
};

// Color configuration for different statuses
const statusColors = {
  running: {
    light: {
      bg: 'bg-gradient-to-r from-green-50 to-emerald-50',
      border: 'border-l-4 border-l-green-500',
      text: 'text-green-800',
      badge: 'bg-gradient-to-r from-green-500 to-emerald-600 text-white',
    },
    dark: {
      bg: 'dark:bg-gradient-to-r dark:from-green-950/30 dark:to-emerald-950/30',
      border: 'dark:border-l-green-600',
      text: 'dark:text-green-300',
      badge: 'dark:from-green-600 dark:to-emerald-700',
    }
  },
  planned: {
    light: {
      bg: 'bg-gradient-to-r from-blue-50 to-sky-50',
      border: 'border-l-4 border-l-blue-400',
      text: 'text-blue-800',
      badge: 'bg-gradient-to-r from-blue-500 to-sky-600 text-white',
    },
    dark: {
      bg: 'dark:bg-gradient-to-r dark:from-blue-950/30 dark:to-sky-950/30',
      border: 'dark:border-l-blue-500',
      text: 'dark:text-blue-300',
      badge: 'dark:from-blue-600 dark:to-sky-700',
    }
  },
  completed: {
    light: {
      bg: 'bg-gradient-to-r from-gray-50 to-slate-50',
      border: 'border-l-4 border-l-gray-400',
      text: 'text-gray-800',
      badge: 'bg-gradient-to-r from-gray-500 to-slate-600 text-white',
    },
    dark: {
      bg: 'dark:bg-gradient-to-r dark:from-gray-900/30 dark:to-slate-900/30',
      border: 'dark:border-l-gray-500',
      text: 'dark:text-gray-300',
      badge: 'dark:from-gray-600 dark:to-slate-700',
    }
  },
  paused: {
    light: {
      bg: 'bg-gradient-to-r from-yellow-50 to-amber-50',
      border: 'border-l-4 border-l-yellow-400',
      text: 'text-yellow-800',
      badge: 'bg-gradient-to-r from-yellow-500 to-amber-600 text-white',
    },
    dark: {
      bg: 'dark:bg-gradient-to-r dark:from-yellow-950/30 dark:to-amber-950/30',
      border: 'dark:border-l-yellow-500',
      text: 'dark:text-yellow-300',
      badge: 'dark:from-yellow-600 dark:to-amber-700',
    }
  },
  cancelled: {
    light: {
      bg: 'bg-gradient-to-r from-red-50 to-rose-50',
      border: 'border-l-4 border-l-red-400',
      text: 'text-red-800',
      badge: 'bg-gradient-to-r from-red-500 to-rose-600 text-white',
    },
    dark: {
      bg: 'dark:bg-gradient-to-r dark:from-red-950/30 dark:to-rose-950/30',
      border: 'dark:border-l-red-500',
      text: 'dark:text-red-300',
      badge: 'dark:from-red-600 dark:to-rose-700',
    }
  }
};

// Status priority for sorting
const statusPriority: Record<string, number> = {
  'running': 1,
  'paused': 2,
  'planned': 3,
  'completed': 4,
  'cancelled': 5
};

export default function Batches() {
  const [batches, setBatches] = useLocalStorage<Batch[]>('qms-batches', mockBatches);
  const [products] = useLocalStorage<Product[]>('qms-products', mockProducts);
  const [lines] = useLocalStorage<ProductionLine[]>('qms-lines', mockLines);
  const [drawerMode, setDrawerMode] = useState<DrawerMode>(null);
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const { toast } = useToast();

  const hasRunningBatch = batches.some(b => b.status === 'running');

  // Sort batches by status priority: running → paused → planned → completed → cancelled
  const sortedBatches = [...batches].sort((a, b) => {
    return statusPriority[a.status] - statusPriority[b.status];
  });

  const filteredBatches = sortedBatches.filter(batch => {
    const matchesSearch = 
      batch.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      getProductName(batch.productId).toLowerCase().includes(searchQuery.toLowerCase()) ||
      getLineName(batch.lineId).toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = 
      statusFilter === 'all' || 
      batch.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getProductName = (productId: string) => 
    products.find(p => p.id === productId)?.name || 'Unknown';
  
  const getLineName = (lineId: string) => 
    lines.find(l => l.id === lineId)?.name || 'Unknown';

  const openDrawer = (mode: DrawerMode, batch?: Batch) => {
    setDrawerMode(mode);
    setSelectedBatch(batch || null);
  };

  const closeDrawer = () => {
    setDrawerMode(null);
    setSelectedBatch(null);
  };

  const handleSubmit = (data: any) => {
    if (drawerMode === 'create') {
      const newBatch: Batch = {
        id: `batch-${Date.now()}`,
        ...data,
        actualQuantity: 0,
        status: 'planned',
        startTime: null,
        endTime: null,
        createdBy: 'current-user',
        approvedBy: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setBatches([...batches, newBatch]);
      toast({ title: 'Batch Created', description: `${newBatch.id} has been created.` });
    } else if (drawerMode === 'edit' && selectedBatch) {
      setBatches(batches.map(b => 
        b.id === selectedBatch.id 
          ? { ...b, ...data, updatedAt: new Date().toISOString() }
          : b
      ));
      toast({ title: 'Batch Updated', description: `${selectedBatch.id} has been updated.` });
    }
    closeDrawer();
  };

  const handleStatusChange = (batch: Batch, newStatus: Batch['status']) => {
    if (newStatus === 'running' && hasRunningBatch && batch.status !== 'running') {
      toast({ 
        title: 'Cannot Start Batch', 
        description: 'Another batch is currently running. Complete it first.',
        variant: 'destructive'
      });
      return;
    }

    setBatches(batches.map(b => 
      b.id === batch.id 
        ? { 
            ...b, 
            status: newStatus, 
            startTime: newStatus === 'running' && !b.startTime ? new Date().toISOString() : b.startTime,
            endTime: newStatus === 'completed' || newStatus === 'cancelled' ? new Date().toISOString() : b.endTime,
            updatedAt: new Date().toISOString() 
          }
        : b
    ));
    toast({ title: 'Status Updated', description: `Batch ${batch.id} is now ${newStatus}.` });
  };

  const getRowClasses = (status: Batch['status']) => {
    const colors = statusColors[status];
    return cn(
      colors.light.bg,
      colors.light.border,
      colors.light.text,
      colors.dark.bg,
      colors.dark.border,
      colors.dark.text,
      'transition-all duration-300'
    );
  };

  const getStatusBadgeClass = (status: Batch['status']) => {
    const colors = statusColors[status];
    return cn(
      'px-2 py-1 rounded-full font-semibold text-xs sm:text-sm shadow-sm transition-all duration-300',
      colors.light.badge,
      colors.dark.badge
    );
  };

  const getQualityThresholdColor = (value: number) => {
    if (value >= 95) return 'text-green-600 dark:text-green-400';
    if (value >= 85) return 'text-blue-600 dark:text-blue-400';
    if (value >= 75) return 'text-yellow-600 dark:text-yellow-400';
    // return 'text-red-600 dark:text-red-400';
  };

  // Responsive font size classes
  const headerFontClass = "font-bold text-slate-900 dark:text-white";
  const cellFontClass = "text-sm sm:text-base";
  const batchIdFontClass = "font-mono font-semibold text-sm sm:text-base";
  const quantityFontClass = "font-mono font-bold text-sm sm:text-base lg:text-lg";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Batch Management"
        description="Create and manage production batches"
        actions={
          <Button onClick={() => openDrawer('create')} className="gap-2 bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-700 hover:to-sky-700">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline bg-blue-600 hover:bg-blue-700">New Batch</span>
            <span className="sm:hidden  bg-blue-600 hover:bg-blue-700">New Batch</span>
          </Button>
        }
      />

      {/* Filters - Improved half-half layout */}
      <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 p-3 sm:p-4 bg-gradient-to-r from-slate-50 to-gray-50 dark:from-gray-900 dark:to-slate-900 rounded-lg shadow-sm">
        {/* <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Filters:</span>
        </div> */}
        <div className="flex flex-1 flex-col sm:flex-row gap-3">
          {/* Search input - takes half width on larger screens */}
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search batches..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-white dark:bg-gray-800 border-slate-300 dark:border-gray-700 text-sm sm:text-base h-11 sm:h-12"
            />
          </div>
          
          {/* Status filter - takes half width on larger screens */}
          <div className="w-full sm:w-48 lg:w-56 flex-shrink-0">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="bg-white dark:bg-gray-800 border-slate-300 dark:border-gray-700 text-sm sm:text-base h-11 sm:h-12">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "w-3 h-3 rounded-full",
                    statusFilter === 'running' && 'bg-green-500',
                    statusFilter === 'planned' && 'bg-blue-500',
                    statusFilter === 'paused' && 'bg-yellow-500',
                    statusFilter === 'completed' && 'bg-gray-500',
                    statusFilter === 'cancelled' && 'bg-red-500',
                    statusFilter === 'all' && 'bg-slate-400'
                  )} />
                  <SelectValue placeholder="All Status" />
                </div>
              </SelectTrigger>
              <SelectContent className="bg-white dark:bg-gray-800 border-slate-300 dark:border-gray-700 text-sm sm:text-base max-h-60">
                <SelectItem value="all" className="focus:bg-slate-100 dark:focus:bg-gray-700">
                  <div className="flex items-center gap-2 ">
                    <div className="w-3 h-3 rounded-full bg-slate-400" />
                    <span>All Status</span>
                  </div>
                </SelectItem>
                <SelectItem value="running" className="focus:bg-green-50 dark:focus:bg-green-950/30">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span>Running</span>
                  </div>
                </SelectItem>
                <SelectItem value="planned" className="focus:bg-blue-50 dark:focus:bg-blue-950/30">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500" />
                    <span>Planned</span>
                  </div>
                </SelectItem>
                <SelectItem value="paused" className="focus:bg-yellow-50 dark:focus:bg-yellow-950/30">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <span>Paused</span>
                  </div>
                </SelectItem>
                <SelectItem value="completed" className="focus:bg-gray-100 dark:focus:bg-gray-700">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-gray-500" />
                    <span>Completed</span>
                  </div>
                </SelectItem>
                <SelectItem value="cancelled" className="focus:bg-red-50 dark:focus:bg-red-950/30">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <span>Cancelled</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Stats Overview - Responsive */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-950/50 dark:to-emerald-950/50 p-3 sm:p-4 rounded-lg border border-green-200 dark:border-green-800">
          <p className="text-xs sm:text-sm text-green-700 dark:text-green-300 font-medium">Running</p>
          <p className="text-xl sm:text-2xl font-bold text-green-900 dark:text-green-100">
            {batches.filter(b => b.status === 'running').length}
          </p>
        </div>
        <div className="bg-gradient-to-br from-yellow-50 to-amber-100 dark:from-yellow-950/50 dark:to-amber-950/50 p-3 sm:p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
          <p className="text-xs sm:text-sm text-yellow-700 dark:text-yellow-300 font-medium">Paused</p>
          <p className="text-xl sm:text-2xl font-bold text-yellow-900 dark:text-yellow-100">
            {batches.filter(b => b.status === 'paused').length}
          </p>
        </div>
        <div className="bg-gradient-to-br from-blue-50 to-sky-100 dark:from-blue-950/50 dark:to-sky-950/50 p-3 sm:p-4 rounded-lg border border-blue-200 dark:border-blue-800">
          <p className="text-xs sm:text-sm text-blue-700 dark:text-blue-300 font-medium">Planned</p>
          <p className="text-xl sm:text-2xl font-bold text-blue-900 dark:text-blue-100">
            {batches.filter(b => b.status === 'planned').length}
          </p>
        </div>
        <div className="hidden sm:block lg:hidden col-span-3"></div>
        <div className="bg-gradient-to-br from-gray-50 to-slate-100 dark:from-gray-950/50 dark:to-slate-950/50 p-3 sm:p-4 rounded-lg border border-gray-200 dark:border-gray-800">
          <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 font-medium">Completed</p>
          <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">
            {batches.filter(b => b.status === 'completed').length}
          </p>
        </div>
        <div className="bg-gradient-to-br from-red-50 to-rose-100 dark:from-red-950/50 dark:to-rose-950/50 p-3 sm:p-4 rounded-lg border border-red-200 dark:border-red-800">
          <p className="text-xs sm:text-sm text-red-700 dark:text-red-300 font-medium">Cancelled</p>
          <p className="text-xl sm:text-2xl font-bold text-red-900 dark:text-red-100">
            {batches.filter(b => b.status === 'cancelled').length}
          </p>
        </div>
      </div>

      {/* Data Table - Responsive */}
      <div className="border border-slate-200 dark:border-gray-800 rounded-lg shadow-sm overflow-hidden">
        {/* Desktop/Laptop Table */}
        <div className="hidden lg:block">
          <Table>
            <TableHeader className="bg-gradient-to-r from-slate-100 to-gray-100 dark:from-gray-900 dark:to-slate-900">
              <TableRow className="border-b border-slate-200 dark:border-gray-800">
                <TableHead className={`${headerFontClass} w-32 text-sm lg:text-base`}>Batch ID</TableHead>
                <TableHead className={`${headerFontClass} w-48 text-sm lg:text-base`}>Product</TableHead>
                <TableHead className={`${headerFontClass} w-30 text-sm lg:text-base`}>Line</TableHead>
                <TableHead className={`${headerFontClass} w-28 text-sm lg:text-base`}>Status</TableHead>
                <TableHead className={`${headerFontClass} w-28 text-sm lg:text-base`}>Target</TableHead>
                <TableHead className={`${headerFontClass} w-24 text-sm lg:text-base`}>Actual</TableHead>
                <TableHead className={`${headerFontClass} w-34 text-sm lg:text-base`}>Quality Threshold</TableHead>
                <TableHead className={`${headerFontClass} w-20 text-sm lg:text-base`}>Shift</TableHead>
                <TableHead className={`${headerFontClass} text-right w-40 text-sm lg:text-base`}>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBatches.map((batch) => (
                <TableRow 
                  key={batch.id} 
                  className={cn(
                    getRowClasses(batch.status),
                    'border-spacing-0 border-slate-100 dark:border-gray-800'
                  )}
                >
                  <TableCell className="py-3 lg:py-4">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        'w-2 h-2 rounded-full',
                        batch.status === 'running' && 'bg-green-500 animate-pulse',
                        batch.status === 'planned' && 'bg-blue-500',
                        batch.status === 'paused' && 'bg-yellow-500',
                        batch.status === 'completed' && 'bg-gray-500',
                        batch.status === 'cancelled' && 'bg-red-500'
                      )} />
                      <span className={batchIdFontClass}>{batch.id}</span>
                    </div>
                  </TableCell>
                  <TableCell className={`${cellFontClass} py-3 lg:py-4`}>
                    <div>
                      <p className="font-medium">{getProductName(batch.productId)}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{batch.productId}</p>
                    </div>
                  </TableCell>
                  <TableCell className="py-3 lg:py-4">
                    <Badge variant="outline" className="bg-white/50 dark:bg-gray-800/50 text-xs">
                      {getLineName(batch.lineId)}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-3 lg:py-4">
                    <span className={getStatusBadgeClass(batch.status)}>
                      {batch.status.charAt(0).toUpperCase() + batch.status.slice(1)}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 lg:py-4">
                    <div className={quantityFontClass}>
                      {batch.targetQuantity.toLocaleString()}
                    </div>
                  </TableCell>
                  <TableCell className="py-3 lg:py-4">
                    <div className={cn(
                      quantityFontClass,
                      batch.actualQuantity >= batch.targetQuantity 
                        ? "text-green-600 dark:text-green-400"
                        : "text-blue-600 dark:text-blue-400"
                    )}>
                      {batch.actualQuantity.toLocaleString()}
                    </div>
                  </TableCell>
                  <TableCell className="py-3 lg:py-4">
                    <div className="flex flex-col items-start">
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "w-3 h-3 rounded-full",
                          getQualityThresholdColor(batch.qualityThreshold)?.replace('text-', 'bg-')
                        )} />
                        <div className={cn(
                          "font-bold text-base lg:text-lg",
                          getQualityThresholdColor(batch.qualityThreshold)
                        )}>
                          <CounterUp value={batch.qualityThreshold} />
                        </div>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {batch.qualityThreshold >= 95 ? 'Excellent' : 
                         batch.qualityThreshold >= 85 ? 'Good' : 
                         batch.qualityThreshold >= 75 ? 'Fair' : 'Poor'}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-3 lg:py-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3 w-3 sm:h-4 sm:w-4 text-slate-400" />
                      <span className="capitalize font-medium text-sm sm:text-base">{batch.shift}</span>
                    </div>
                  </TableCell>
                  <TableCell className="py-3 lg:py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <div className="flex gap-1 bg-white/50 dark:bg-gray-800/50 p-1 rounded-lg">
                        {batch.status === 'planned' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleStatusChange(batch, 'running')}
                            disabled={hasRunningBatch}
                            className="h-7 w-7 sm:h-8 sm:w-8 p-0 hover:bg-green-100 dark:hover:bg-green-900/30 text-green-600 dark:text-green-400"
                            title="Start Batch"
                          >
                            <Play className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                        )}
                        {batch.status === 'running' && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleStatusChange(batch, 'paused')}
                              className="h-7 w-7 sm:h-8 sm:w-8 p-0 hover:bg-yellow-100 dark:hover:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400"
                              title="Pause Batch"
                            >
                              <Pause className="h-3 w-3 sm:h-4 sm:w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleStatusChange(batch, 'completed')}
                              className="h-7 w-7 sm:h-8 sm:w-8 p-0 hover:bg-green-100 dark:hover:bg-green-900/30 text-green-600 dark:text-green-400"
                              title="Complete Batch"
                            >
                              <CheckCircle className="h-3 w-3 sm:h-4 sm:w-4" />
                            </Button>
                          </>
                        )}
                        {batch.status === 'paused' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleStatusChange(batch, 'running')}
                            disabled={hasRunningBatch}
                            className="h-7 w-7 sm:h-8 sm:w-8 p-0 hover:bg-green-100 dark:hover:bg-green-900/30 text-green-600 dark:text-green-400"
                            title="Resume Batch"
                          >
                            <Play className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                        )}
                        {(batch.status === 'running' || batch.status === 'paused') && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleStatusChange(batch, 'cancelled')}
                            className="h-7 w-7 sm:h-8 sm:w-8 p-0 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400"
                            title="Cancel Batch"
                          >
                            <XCircle className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                        )}
                      </div>
                      <div className="flex gap-1 bg-white/50 dark:bg-gray-800/50 p-1 rounded-lg">
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => openDrawer('view', batch)}
                          className="h-7 w-7 sm:h-8 sm:w-8 p-0 hover:bg-blue-100 dark:hover:bg-blue-900/30"
                          title="View Details"
                        >
                          <Eye className="h-3 w-3 sm:h-4 sm:w-4" />
                        </Button>
                        {batch.status === 'running' && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => openDrawer('edit', batch)}
                            className="h-7 w-7 sm:h-8 sm:w-8 p-0 hover:bg-blue-100 dark:hover:bg-blue-900/30"
                            title="Edit Batch"
                          >
                            <Pencil className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Tablet View */}
        <div className="hidden md:block lg:hidden">
          <Table>
            <TableHeader className="bg-gradient-to-r from-slate-100 to-gray-100 dark:from-gray-900 dark:to-slate-900">
              <TableRow className="border-b border-slate-200 dark:border-gray-800">
                <TableHead className={`${headerFontClass} text-sm`}>Batch ID</TableHead>
                <TableHead className={`${headerFontClass} text-sm`}>Product</TableHead>
                <TableHead className={`${headerFontClass} text-sm`}>Status</TableHead>
                <TableHead className={`${headerFontClass} text-sm`}>Quantity</TableHead>
                <TableHead className={`${headerFontClass} text-sm`}>Quality</TableHead>
                <TableHead className={`${headerFontClass} text-right text-sm`}>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBatches.map((batch) => (
                <TableRow 
                  key={batch.id} 
                  className={cn(
                    getRowClasses(batch.status),
                    'border-b border-slate-100 dark:border-gray-800'
                  )}
                >
                  <TableCell className="py-3">
                    <div className="flex items-center gap-2">
                      <div className={cn(
                        'w-2 h-2 rounded-full',
                        batch.status === 'running' && 'bg-green-500 animate-pulse',
                        batch.status === 'planned' && 'bg-blue-500',
                        batch.status === 'paused' && 'bg-yellow-500',
                        batch.status === 'completed' && 'bg-gray-500',
                        batch.status === 'cancelled' && 'bg-red-500'
                      )} />
                      <div>
                        <span className={batchIdFontClass}>{batch.id}</span>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{getLineName(batch.lineId)}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className={`${cellFontClass} py-3`}>
                    <div>
                      <p className="font-medium">{getProductName(batch.productId)}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Calendar className="h-3 w-3 text-slate-400" />
                        <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">{batch.shift}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-3">
                    <span className={getStatusBadgeClass(batch.status)}>
                      {batch.status.charAt(0).toUpperCase() + batch.status.slice(1)}
                    </span>
                  </TableCell>
                  <TableCell className="py-3">
                    <div className="space-y-1">
                      <div className={quantityFontClass}>
                        {batch.actualQuantity.toLocaleString()}/{batch.targetQuantity.toLocaleString()}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Target: {batch.targetQuantity.toLocaleString()}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-3">
                    <div className="flex flex-col items-start">
                      <div className="flex items-center gap-1">
                        <div className={cn(
                          "w-2 h-2 rounded-full",
                          getQualityThresholdColor(batch.qualityThreshold)?.replace('text-', 'bg-')
                        )} />
                        <div className={cn(
                          "font-bold text-base",
                          getQualityThresholdColor(batch.qualityThreshold)
                        )}>
                          {batch.qualityThreshold}
                        </div>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {batch.qualityThreshold >= 95 ? 'Excellent' : 
                         batch.qualityThreshold >= 85 ? 'Good' : 
                         batch.qualityThreshold >= 75 ? 'Fair' : 'Poor'}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                            <MoreVertical className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuItem onClick={() => openDrawer('view', batch)}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          {batch.status === 'running' && (
                            <DropdownMenuItem onClick={() => openDrawer('edit', batch)}>
                              <Pencil className="mr-2 h-4 w-4" />
                              Edit Batch
                            </DropdownMenuItem>
                          )}
                          {batch.status === 'planned' && (
                            <DropdownMenuItem 
                              onClick={() => handleStatusChange(batch, 'running')}
                              disabled={hasRunningBatch}
                            >
                              <Play className="mr-2 h-4 w-4" />
                              Start Batch
                            </DropdownMenuItem>
                          )}
                          {batch.status === 'running' && (
                            <>
                              <DropdownMenuItem onClick={() => handleStatusChange(batch, 'paused')}>
                                <Pause className="mr-2 h-4 w-4" />
                                Pause Batch
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleStatusChange(batch, 'completed')}>
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Complete Batch
                              </DropdownMenuItem>
                            </>
                          )}
                          {batch.status === 'paused' && (
                            <DropdownMenuItem 
                              onClick={() => handleStatusChange(batch, 'running')}
                              disabled={hasRunningBatch}
                            >
                              <Play className="mr-2 h-4 w-4" />
                              Resume Batch
                            </DropdownMenuItem>
                          )}
                          {(batch.status === 'running' || batch.status === 'paused') && (
                            <DropdownMenuItem 
                              onClick={() => handleStatusChange(batch, 'cancelled')}
                              className="text-red-600 dark:text-red-400"
                            >
                              <XCircle className="mr-2 h-4 w-4" />
                              Cancel Batch
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Mobile View */}
        <div className="block md:hidden">
          {filteredBatches.map((batch) => (
            <div
              key={batch.id}
              className={cn(
                getRowClasses(batch.status),
                'p-4 border-b border-slate-100 dark:border-gray-800'
              )}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    'w-2 h-2 rounded-full mt-1',
                    batch.status === 'running' && 'bg-green-500 animate-pulse',
                    batch.status === 'planned' && 'bg-blue-500',
                    batch.status === 'paused' && 'bg-yellow-500',
                    batch.status === 'completed' && 'bg-gray-500',
                    batch.status === 'cancelled' && 'bg-red-500'
                  )} />
                  <div>
                    <h3 className={batchIdFontClass}>{batch.id}</h3>
                    <span className={getStatusBadgeClass(batch.status)}>
                      {batch.status.charAt(0).toUpperCase() + batch.status.slice(1)}
                    </span>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={() => openDrawer('view', batch)}
                  className="h-8 w-8 p-0"
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </div>

              {/* Content */}
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Product</p>
                  <p className={`${cellFontClass} font-medium`}>{getProductName(batch.productId)}</p>
                </div>
                <div>
                  <p className="text-md text-slate-600 dark:text-slate-400">Line</p>
                  <p className={`${cellFontClass}`}>{getLineName(batch.lineId)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Quantity</p>
                  <div className={quantityFontClass}>
                    {batch.actualQuantity.toLocaleString()}/{batch.targetQuantity.toLocaleString()}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Quality</p>
                  <div className="flex items-center gap-1">
                    <div className={cn(
                      "w-2 h-2 rounded-full",
                      getQualityThresholdColor(batch.qualityThreshold)?.replace('text-', 'bg-')
                    )} />
                    <div className={cn(
                      "font-bold text-base",
                      getQualityThresholdColor(batch.qualityThreshold)
                    )}>
                      {batch.qualityThreshold}
                    </div>
                  </div>
                </div>
              </div>

              {/* Shift and Actions */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-gray-700">
                <div className="flex items-center gap-2">
                  <Calendar className="h-3 w-3 text-slate-400" />
                  <span className="text-sm text-slate-600 dark:text-slate-300 capitalize">{batch.shift}</span>
                </div>
                <div className="flex gap-1">
                  {batch.status === 'planned' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleStatusChange(batch, 'running')}
                      disabled={hasRunningBatch}
                      className="h-7 w-7 p-0 text-green-600 dark:text-green-400"
                    >
                      <Play className="h-3 w-3" />
                    </Button>
                  )}
                  {batch.status === 'running' && (
                    <>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleStatusChange(batch, 'paused')}
                        className="h-7 w-7 p-0 text-yellow-600 dark:text-yellow-400"
                      >
                        <Pause className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleStatusChange(batch, 'completed')}
                        className="h-7 w-7 p-0 text-green-600 dark:text-green-400"
                      >
                        <CheckCircle className="h-3 w-3" />
                      </Button>
                    </>
                  )}
                  {batch.status === 'paused' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleStatusChange(batch, 'running')}
                      disabled={hasRunningBatch}
                      className="h-7 w-7 p-0 text-green-600 dark:text-green-400"
                    >
                      <Play className="h-3 w-3" />
                    </Button>
                  )}
                  {batch.status === 'running' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openDrawer('edit', batch)}
                      className="h-7 w-7 p-0"
                    >
                      <Pencil className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredBatches.length === 0 && (
          <div className="text-center py-8 sm:py-12 bg-gradient-to-r from-slate-50 to-gray-50 dark:from-gray-900 dark:to-slate-900">
            <AlertCircle className="h-8 w-8 sm:h-12 sm:w-12 text-slate-300 dark:text-gray-700 mx-auto mb-3 sm:mb-4" />
            <p className="text-base sm:text-lg font-medium text-slate-600 dark:text-slate-400 mb-1 sm:mb-2">No batches found</p>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-500">
              Try adjusting your search or filter criteria
            </p>
          </div>
        )}
      </div>

      {/* Right Drawer */}
      <RightDrawer
        isOpen={drawerMode !== null}
        onClose={closeDrawer}
        title={
          drawerMode === 'create' ? 'Create New Batch' :
          drawerMode === 'edit' ? 'Edit Batch' :
          'Batch Details'
        }
        width="xl"
      >
        {drawerMode === 'view' && selectedBatch ? (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-slate-50 to-gray-50 dark:from-gray-900 dark:to-slate-900 p-4 sm:p-6 rounded-lg">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-mono font-bold text-lg sm:text-xl">{selectedBatch.id}</h3>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Batch Details</p>
                </div>
                <span className={getStatusBadgeClass(selectedBatch.status)}>
                  {selectedBatch.status.charAt(0).toUpperCase() + selectedBatch.status.slice(1)}
                </span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="space-y-2">
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Product</p>
                  <p className="font-medium text-sm sm:text-base">{getProductName(selectedBatch.productId)}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Line</p>
                  <p className="font-medium text-sm sm:text-base">{getLineName(selectedBatch.lineId)}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Target Quantity</p>
                  <p className="font-mono font-bold text-base sm:text-lg">{selectedBatch.targetQuantity.toLocaleString()}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Actual Quantity</p>
                  <p className="font-mono font-bold text-base sm:text-lg">{selectedBatch.actualQuantity.toLocaleString()}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Shift</p>
                  <p className="capitalize font-medium text-sm sm:text-base">{selectedBatch.shift}</p>
                </div>
                <div className="space-y-2">
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Quality Threshold</p>
                  <div className={cn(
                    "text-xl sm:text-3xl font-bold",
                    getQualityThresholdColor(selectedBatch.qualityThreshold)
                  )}>
                    {selectedBatch.qualityThreshold}
                  </div>
                </div>
              </div>

              {selectedBatch.notes && (
                <div className="mt-4 sm:mt-6 p-3 sm:p-4 bg-white dark:bg-gray-800 rounded-lg border border-slate-200 dark:border-gray-700">
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mb-2">Notes</p>
                  <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300">{selectedBatch.notes}</p>
                </div>
              )}
            </div>

            <div className="flex gap-3 sm:gap-4 pt-4">
              <Button 
                onClick={() => openDrawer('edit', selectedBatch)} 
                className="flex-1 bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-700 hover:to-sky-700 text-sm sm:text-base"
                disabled={selectedBatch.status !== 'running'}
              >
                Edit Batch
              </Button>
            </div>
          </div>
        ) : (
          <BatchForm
            batch={selectedBatch || undefined}
            products={products}
            lines={lines}
            onSubmit={handleSubmit}
            onCancel={closeDrawer}
          />
        )}
      </RightDrawer>
    </div>
  );
}