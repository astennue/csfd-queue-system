// ============================================
// CSFD Queueing System - Type Definitions
// ============================================

// User Roles
export type UserRole = 'super_admin' | 'center_director' | 'admin_staff' | 'student_assistant' | 'lvs';

export interface User {
  id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  avatar?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
}

// Service/Transaction Types
export type ServiceType = 
  | 'good_moral'
  | 'complaint'
  | 'community_admin'
  | 'uniform_exemption'
  | 'child_admission'
  | 'cross_dressing'
  | 'other';

export const ServiceTypeLabels: Record<ServiceType, string> = {
  good_moral: 'Good Moral Certificate',
  complaint: 'Complaint',
  community_admin: 'Community/Administrative Related',
  uniform_exemption: 'Uniform Exemption Clearance',
  child_admission: 'Child Admission Clearance',
  cross_dressing: 'Cross Dressing Clearance',
  other: 'Other',
};

// Special Assistance
export type SpecialAssistance = 'none' | 'pwd' | 'senior' | 'pregnant' | 'other';

export const SpecialAssistanceLabels: Record<SpecialAssistance, string> = {
  none: 'None',
  pwd: 'Person with Disability',
  senior: 'Senior Citizen',
  pregnant: 'Pregnant',
  other: 'Other Special Needs',
};

// Queue Status
export type QueueStatus = 'waiting' | 'serving' | 'hold' | 'completed' | 'cancelled';

// Counter Status
export type CounterStatus = 'active' | 'idle' | 'paused' | 'offline';

// Counter
export interface Counter {
  id: string;
  number: number;
  name: string;
  status: CounterStatus;
  assignedStaffId?: string;
  assignedStaffName?: string;
  currentQueueId?: string;
  currentQueueNumber?: string;
  currentClientName?: string;
  serviceType?: ServiceType;
  startedAt?: Date;
}

// Queue Entry
export interface QueueEntry {
  id: string;
  queueNumber: string;
  transactionCode: string;
  clientName: string;
  email: string;
  serviceType: ServiceType;
  specialAssistance: SpecialAssistance;
  specialAssistanceDetails?: string;
  status: QueueStatus;
  counterId?: string;
  counterNumber?: number;
  assignedStaffId?: string;
  assignedStaffName?: string;
  createdAt: Date;
  startedAt?: Date;
  completedAt?: Date;
  holdAt?: Date;
  holdReason?: string;
  estimatedTime?: number;
  notes?: string;
}

// Transaction History
export interface TransactionHistory {
  id: string;
  queueEntry: QueueEntry;
  staffId: string;
  staffName: string;
  counterId: string;
  counterNumber: number;
  action: 'start' | 'hold' | 'resume' | 'end' | 'transfer';
  timestamp: Date;
  details?: string;
}

// Announcement
export interface Announcement {
  id: string;
  title: string;
  message: string;
  isPinned: boolean;
  showOnDisplay: boolean;
  createdBy: string;
  createdByName: string;
  createdAt: Date;
  expiresAt?: Date;
  isActive: boolean;
}

// Statistics
export interface DailyStats {
  date: string;
  totalServed: number;
  avgWaitTime: number;
  avgServiceTime: number;
  byServiceType: Record<ServiceType, number>;
}

export interface QuarterlyStats {
  quarter: number;
  year: number;
  totalServed: number;
  avgWaitTime: number;
  byServiceType: Record<ServiceType, number>;
}

// Filter Options
export interface TransactionFilter {
  startDate?: Date;
  endDate?: Date;
  serviceType?: ServiceType;
  status?: QueueStatus;
  counterId?: string;
  staffId?: string;
  searchQuery?: string;
}

// Auth Context
export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Theme
export type Theme = 'light' | 'dark';

// Form Data
export interface QueueFormData {
  firstName: string;
  lastName: string;
  email: string;
  serviceType: ServiceType;
  specialAssistance: SpecialAssistance;
  specialAssistanceDetails?: string;
}

// Live Display Data
export interface LiveDisplayData {
  nowServing: QueueEntry | null;
  nextInLine: QueueEntry[];
  announcements: Announcement[];
  counters: Counter[];
  currentTime: Date;
}
