// Line Management Types
export type LineStatus = 'running' | 'idle';
export interface ProductionLine {
  id: string;
  name: string;
  speed: number; 
  location: string;
  status: LineStatus;
  lastMaintenance: string;
  capacity: number; 
  assignedOperators: Array<string | { id: string; name: string }>;
  createdAt: string;
  updatedAt: string;
  hardwareActive: boolean;
}

// Batch Management Types
export type BatchStatus = 'planned' | 'running' | 'paused' | 'completed' | 'cancelled';
export type ShiftType = 'morning' | 'evening' | 'night';

export interface Batch {
  id: string;
  productId: string;
  lineId: string;
  targetQuantity: number;
  actualQuantity: number;
  status: BatchStatus;
  qualityThreshold: number; // % acceptable defects
  shift: ShiftType;
  notes: string;
  createdBy: string;
  approvedBy: string | null;
  startTime: string | null;
  endTime: string | null;
  createdAt: string;
  updatedAt: string;
}

// Product Management Types
export type ProductStatus = 'active' | 'inactive' | 'discontinued';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  image: string;
  defectTypes: string[];
  qualityStandards: string;
  barcode: string;
  manufacturingCost: number;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
}

// User Management Types
export type UserRole = 'admin' | 'supervisor' | 'operator' | 'viewer';
export type UserStatus = 'active' | 'inactive' | 'suspended';

export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: UserRole;
  shift: ShiftType;
  department: string;
  profilePicture: string;
  lastLogin: string | null;
  status: UserStatus;
  assignedLines: string[];
  createdAt: string;
  updatedAt: string;
}

// Dashboard Types
export interface DashboardStats {
  totalProduction: number;
  defectRate: number;
  oee: number;
  activeLines: number;
  totalLines: number;
  runningBatches: number;
}

export interface DefectData {
  type: string;
  count: number;
  percentage: number;
}

export interface ProductionTrend {
  date: string;
  production: number;
  defects: number;
  quality: number;
}

// Report Types
export type ReportPeriod = 'hourly' | 'daily' | 'weekly' | 'monthly';

export interface ReportFilter {
  startDate: string;
  endDate: string;
  lineIds: string[];
  shifts: ShiftType[];
  period: ReportPeriod;
}

// Settings Types
export interface CompanySettings {
  name: string;
  logo: string;
  timezone: string;
  dateFormat: string;
  currency: string;
}

export interface SystemPreferences {
  autoRefresh: boolean;
  refreshInterval: number;
  notifications: boolean;
  emailReports: boolean;
}
