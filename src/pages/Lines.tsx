import { useState } from "react";
import { Plus, Pencil, Eye, Trash2, Search, Power } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { RightDrawer } from "@/components/layout/RightDrawer";
import { LineForm } from "@/components/forms/LineForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useToast } from "@/hooks/use-toast";
import { mockLines } from "@/data/mockData";
import { ProductionLine } from "@/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

type DrawerMode = "create" | "edit" | "view" | null;
type StatusFilter = "all" | "running" | "idle";

export default function Lines() {
  const [lines, setLines] = useLocalStorage<ProductionLine[]>(
    "qms-lines",
    mockLines
  );
  const [drawerMode, setDrawerMode] = useState<DrawerMode>(null);
  const [selectedLine, setSelectedLine] = useState<ProductionLine | null>(null);
  // const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const { toast } = useToast();

  // Filter lines based on search query and status filter
  const filteredLines = lines.filter((line) => {
    // Search filter
    const matchesSearch = 
      line.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      line.location.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Status filter
    const matchesStatus = 
      statusFilter === "all" || 
      line.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const openDrawer = (mode: DrawerMode, line?: ProductionLine) => {
    setDrawerMode(mode);
    setSelectedLine(line || null);
  };

  const closeDrawer = () => {
    setDrawerMode(null);
    setSelectedLine(null);
  };

  const handleSubmit = (
    data: Omit<
      ProductionLine,
      "id" | "assignedOperators" | "createdAt" | "updatedAt" | "lastMaintenance"
    >
  ) => {
    if (drawerMode === "create") {
      const newLine: ProductionLine = {
        id: `line-${Date.now()}`,
        ...data,
        assignedOperators: [],
        lastMaintenance: new Date().toISOString().split("T")[0],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setLines([...lines, newLine]);
      toast({
        title: "Line Created",
        description: `${data.name} has been added successfully.`,
      });
    } else if (drawerMode === "edit" && selectedLine) {
      setLines(
        lines.map((l) =>
          l.id === selectedLine.id
            ? { ...l, ...data, updatedAt: new Date().toISOString() }
            : l
        )
      );
      toast({
        title: "Line Updated",
        description: `${data.name} has been updated.`,
      });
    }
    closeDrawer();
  };

  // const handleDelete = () => {
  //   if (selectedLine) {
  //     setLines(lines.filter((l) => l.id !== selectedLine.id));
  //     toast({
  //       title: "Line Deleted",
  //       description: `${selectedLine.name} has been removed.`,
  //       variant: "destructive",
  //     });
  //     setDeleteDialogOpen(false);
  //     setSelectedLine(null);
  //   }
  // };

  const toggleHardware = (lineId: string) => {
    setLines(
      lines.map((line) =>
        line.id === lineId
          ? { ...line, hardwareActive: !line.hardwareActive }
          : line
      )
    );
    const line = lines.find((l) => l.id === lineId);
    if (line) {
      toast({
        title: "Hardware Status Updated",
        description: `${line.name} hardware is now ${
          !line.hardwareActive ? "ON" : "OFF"
        }.`,
      });
    }
  };

  const getUtilization = (line: ProductionLine) => {
    return Math.round(((line.speed * 60) / line.capacity) * 100);
  };

  // Mock data for utilization graph
  const getUtilizationGraph = (utilization: number) => {
    const points = Array.from({ length: 8 }, (_, i) =>
      Math.max(0, Math.min(100, utilization + (Math.random() * 20 - 10)))
    );
    return points;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "running":
        return "bg-green-500";
      case "idle":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Production Lines"
        description="Manage and monitor all production lines"
        actions={
          <Button
            onClick={() => openDrawer("create")}
            className="bg-blue-600 hover:bg-blue-700 gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Line
          </Button>
        }
      />

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search lines..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        
        {/* Status Tabs */}
        <Tabs
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as StatusFilter)}
          className="w-full sm:w-auto"
        >
          <TabsList className="bg-gray-100 dark:bg-gray-900">
            <TabsTrigger
              value="all"
              className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-800 dark:text-gray-300"
            >
              All
            </TabsTrigger>
            <TabsTrigger
              value="running"
              className="data-[state=active]:bg-green-50 dark:data-[state=active]:bg-green-900/30 data-[state=active]:text-green-700 dark:data-[state=active]:text-green-300"
            >
              Running
            </TabsTrigger>
            <TabsTrigger
              value="idle"
              className="data-[state=active]:bg-red-50 dark:data-[state=active]:bg-red-900/30 data-[state=active]:text-red-700 dark:data-[state=active]:text-red-300"
            >
              Idle
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Grid View - 2 columns per row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredLines.map((line) => {
          const utilization = getUtilization(line);
          const graphData = getUtilizationGraph(utilization);
          const maxValue = Math.max(...graphData);
          const minValue = Math.min(...graphData);

          return (
            <Card
              key={line.id}
              className="overflow-hidden hover:shadow-lg transition-shadow"
            >
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{line.name}</CardTitle>
                    <CardDescription className="mt-1">
                      {line.location}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-3 h-3 rounded-full ${getStatusColor(
                        line.status
                      )}`}
                    />
                    <span className="text-sm font-medium capitalize">
                      {line.status === "running" ? "Running" : "Idle"}
                    </span>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Status row with colors */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        line.status === "running"
                          ? "bg-green-500"
                          : "bg-red-500"
                      }`}
                    />
                    <span
                      className={`text-sm font-medium ${
                        line.status === "running"
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {line.status === "running" ? "Running" : "Idle"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Power
                      className={`h-4 w-4 ${
                        line.hardwareActive ? "text-green-500" : "text-red-500"
                      }`}
                    />
                    <span className="text-sm">Hardware</span>
                    <Switch
                      checked={line.hardwareActive}
                      onCheckedChange={() => toggleHardware(line.id)}
                      className="data-[state=checked]:bg-green-500 data-[state=unchecked]:bg-red-500"
                    />
                    <span
                      className={`text-sm font-medium ${
                        line.hardwareActive
                          ? "text-green-600 dark:text-green-400"
                          : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {line.hardwareActive ? "ON" : "OFF"}
                    </span>
                  </div>
                </div>

                {/* Speed and Capacity */}
                {/* <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Speed</p>
                    <p className="text-lg font-mono font-semibold">
                      {line.speed} ppm
                    </p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Capacity</p>
                    <p className="text-lg font-mono font-semibold">
                      {line.capacity}/hr
                    </p>
                  </div>
                </div> */}

                {/* Last Maintenance */}
                <div className="flex items-center justify-between pt-2 border-t">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Last Maintenance
                    </p>
                    <p className="text-sm font-medium">
                      {line.lastMaintenance}
                    </p>
                  </div>

                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openDrawer("view", line)}
                      className="hover:bg-blue-50 text-blue-600 hover:text-blue-700"
                      title="View Details"
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => openDrawer("edit", line)}
                      className="hover:bg-yellow-50 text-yellow-600 hover:text-yellow-700"
                      title="Edit Line"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    {/* <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setSelectedLine(line);
                        setDeleteDialogOpen(true);
                      }}
                      className="hover:bg-red-50 text-red-600 hover:text-red-700"
                      title="Delete Line"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button> */}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredLines.length === 0 && (
        <div className="text-center py-12 border rounded-lg">
          <p className="text-muted-foreground">
            {searchQuery || statusFilter !== "all"
              ? "No production lines found matching your criteria"
              : "No production lines found"}
          </p>
          <Button
            onClick={() => openDrawer("create")}
            variant="outline"
            className="mt-4 gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Your First Line
          </Button>
        </div>
      )}

      {/* Right Drawer - Increased width */}
      <RightDrawer
        isOpen={drawerMode !== null}
        onClose={closeDrawer}
        title={
          drawerMode === "create"
            ? "Add New Line"
            : drawerMode === "edit"
            ? "Edit Line"
            : "Line Details"
        }
        width="xl"
      >
        {drawerMode === "view" && selectedLine ? (
          <div className="space-y-6">
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="text-lg font-medium">{selectedLine.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Location</p>
                <p className="text-lg">{selectedLine.location}</p>
              </div>
              <div className="flex items-center gap-2">
                <p className="text-sm text-muted-foreground">Status:</p>
                <div
                  className={`w-3 h-3 rounded-full ${getStatusColor(
                    selectedLine.status
                  )}`}
                />
                <span
                  className={`font-medium capitalize ${
                    selectedLine.status === "running"
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {selectedLine.status === "running" ? "Running" : "Idle"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <p className="text-sm text-muted-foreground">Hardware:</p>
                <Switch
                  checked={selectedLine.hardwareActive}
                  disabled
                  className="data-[state=checked]:bg-green-500"
                />
                <span
                  className={`font-medium ${
                    selectedLine.hardwareActive
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {selectedLine.hardwareActive ? "ON" : "OFF"}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-muted-foreground">Speed</p>
                  <p className="text-xl font-mono font-semibold">
                    {selectedLine.speed} ppm
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Capacity</p>
                  <p className="text-xl font-mono font-semibold">
                    {selectedLine.capacity}/hr
                  </p>
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  Last Maintenance
                </p>
                <p className="text-lg font-medium">
                  {selectedLine.lastMaintenance}
                </p>
              </div>
            </div>
            <div className="pt-4 border-t flex justify-center">
              <Button
                onClick={() => openDrawer("edit", selectedLine)}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 dark:from-blue-500 dark:to-indigo-500 dark:hover:from-blue-600 dark:hover:to-indigo-600 px-8 py-6 text-md"
                size="lg"
              >
                Edit Line
              </Button>
            </div>
          </div>
        ) : (
          <LineForm
            line={selectedLine || undefined}
            onSubmit={handleSubmit}
            onCancel={closeDrawer}
          />
        )}
      </RightDrawer>

      {/* Delete Confirmation */}
      {/* <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Production Line?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{selectedLine?.name}"? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog> */}
    </div>
  );
}