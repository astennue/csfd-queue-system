// ============================================
// CSFD Queueing System - Mock Data
// Compatible with Supabase backend
// ============================================

import type { 
  User, 
  Counter, 
  Announcement, 
  QueueEntry, 
  ServiceType, 
  SpecialAssistance,
  QueueStatus 
} from '@/types';

// ============================================
// Updated Credentials (as provided)
// ============================================

export const mockUsers: User[] = [
  {
    id: '1',
    email: 'rein@csfd.umak.edu.ph',
    password: '@CSFDSARein03082026',
    firstName: 'Rein',
    lastName: 'Super Admin',
    role: 'super_admin',
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    lastLogin: new Date(),
  },
  {
    id: '2',
    email: 'dir@csfd.umak.edu.ph',
    password: '@CSFDDIRPoms03082026',
    firstName: 'Poms',
    lastName: 'Director',
    role: 'center_director',
    isActive: true,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
    lastLogin: new Date(),
  },
  {
    id: '3',
    email: 'sam@csfd.umak.edu.ph',
    password: '@CSFDAS1SAM03082026',
    firstName: 'Sam',
    lastName: 'Staff',
    role: 'admin_staff',
    isActive: true,
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-02-01'),
    lastLogin: new Date(),
  },
  {
    id: '4',
    email: 'alma@csfd.umak.edu.ph',
    password: '@CSFDAS2ALMA03082026',
    firstName: 'Alma',
    lastName: 'Staff',
    role: 'admin_staff',
    isActive: true,
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-02-01'),
    lastLogin: new Date(),
  },
];

// ============================================
// Mock Counters
// ============================================

export const mockCounters: Counter[] = [
  {
    id: 'c1',
    number: 1,
    name: 'Counter 1',
    status: 'active',
    assignedStaffId: '3',
    assignedStaffName: 'Sam Staff',
    currentQueueId: 'q1',
    currentQueueNumber: 'A001',
    currentClientName: 'John Smith',
    serviceType: 'good_moral',
    startedAt: new Date(),
  },
  {
    id: 'c2',
    number: 2,
    name: 'Counter 2',
    status: 'idle',
    assignedStaffId: '4',
    assignedStaffName: 'Alma Staff',
  },
  {
    id: 'c3',
    number: 3,
    name: 'Counter 3',
    status: 'idle',
  },
];

// ============================================
// Mock Announcements
// ============================================

export const mockAnnouncements: Announcement[] = [
  {
    id: 'a1',
    title: 'Welcome to CSFD',
    message: 'Please wait for your queue number to be called. Thank you for your patience.',
    isPinned: true,
    showOnDisplay: true,
    createdBy: '1',
    createdByName: 'Rein Super Admin',
    createdAt: new Date(),
    isActive: true,
  },
];

// ============================================
// Mock Queue Entries
// ============================================

export const createMockQueueEntry = (status: QueueStatus = 'waiting'): QueueEntry => {
  const services: ServiceType[] = ['good_moral', 'complaint', 'uniform_exemption', 'child_admission', 'cross_dressing', 'other'];
  const assistance: SpecialAssistance[] = ['none', 'pwd', 'senior', 'pregnant', 'other'];
  
  const serviceType = services[Math.floor(Math.random() * services.length)];
  const specialAssistance = assistance[Math.floor(Math.random() * assistance.length)];
  
  return {
    id: crypto.randomUUID(),
    queueNumber: generateQueueNumber(),
    transactionCode: generateTransactionCode(),
    clientName: `Client ${Math.floor(Math.random() * 1000)}`,
    email: `client${Math.floor(Math.random() * 1000)}@email.com`,
    serviceType,
    specialAssistance,
    status,
    createdAt: new Date(Date.now() - Math.floor(Math.random() * 3600000)),
    estimatedTime: 15,
    ...(status === 'serving' && {
      counterId: 'c1',
      counterNumber: 1,
      assignedStaffId: '3',
      assignedStaffName: 'Sam Staff',
      startedAt: new Date(),
    }),
    ...(status === 'completed' && {
      counterId: 'c1',
      counterNumber: 1,
      assignedStaffId: '3',
      assignedStaffName: 'Sam Staff',
      startedAt: new Date(Date.now() - 1800000),
      completedAt: new Date(),
    }),
    ...(status === 'hold' && {
      counterId: 'c1',
      counterNumber: 1,
      assignedStaffId: '3',
      assignedStaffName: 'Sam Staff',
      startedAt: new Date(Date.now() - 600000),
      holdAt: new Date(),
      holdReason: 'Waiting for additional documents',
    }),
  };
};

// ============================================
// Utility Functions
// ============================================

let queueCounter = 1;

export function generateQueueNumber(): string {
  const prefix = 'A';
  const number = queueCounter.toString().padStart(3, '0');
  queueCounter++;
  return `${prefix}${number}`;
}

export function generateTransactionCode(): string {
  const date = new Date();
  const dateStr = `${(date.getMonth() + 1).toString().padStart(2, '0')}${date.getDate().toString().padStart(2, '0')}${date.getFullYear()}`;
  const randomNum = Math.floor(100000 + Math.random() * 900000);
  return `CSFD${dateStr}-${randomNum}`;
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date);
}

export function formatDateTime(date: Date): string {
  return `${formatDate(date)} ${formatTime(date)}`;
}

export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export function getRoleLabel(role: string): string {
  const labels: Record<string, string> = {
    super_admin: 'Super Admin',
    center_director: 'Center Director',
    admin_staff: 'Administrative Staff',
    student_assistant: 'Student Assistant',
    lvs: 'Legit Volunteer Student',
  };
  return labels[role] || role;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    waiting: 'bg-yellow-500',
    serving: 'bg-blue-500',
    hold: 'bg-orange-500',
    completed: 'bg-green-500',
    cancelled: 'bg-red-500',
    active: 'bg-green-500',
    idle: 'bg-gray-400',
    paused: 'bg-yellow-500',
    offline: 'bg-red-500',
  };
  return colors[status] || 'bg-gray-400';
}

// ============================================
// Supabase Integration Helpers
// ============================================

// These functions will be replaced with actual Supabase calls
export const supabaseHelpers = {
  // Auth
  signIn: async (_email: string, _password: string) => {
    // TODO: Replace with Supabase auth
    return { user: null, error: null };
  },
  signOut: async () => {
    // TODO: Replace with Supabase auth
    return { error: null };
  },
  
  // Queue
  fetchQueueEntries: async () => {
    // TODO: Replace with Supabase query
    return { data: [], error: null };
  },
  
  createQueueEntry: async (_entry: Partial<QueueEntry>) => {
    // TODO: Replace with Supabase insert
    return { data: null, error: null };
  },
  
  updateQueueEntry: async (_id: string, _updates: Partial<QueueEntry>) => {
    // TODO: Replace with Supabase update
    return { data: null, error: null };
  },
  
  // Counters
  fetchCounters: async () => {
    // TODO: Replace with Supabase query
    return { data: [], error: null };
  },
  
  updateCounter: async (_id: string, _updates: Partial<Counter>) => {
    // TODO: Replace with Supabase update
    return { data: null, error: null };
  },
  
  // Real-time subscriptions
  subscribeToQueue: (_callback: (payload: any) => void) => {
    // TODO: Replace with Supabase realtime subscription
    return { unsubscribe: () => {} };
  },
  
  subscribeToCounters: (_callback: (payload: any) => void) => {
    // TODO: Replace with Supabase realtime subscription
    return { unsubscribe: () => {} };
  },
};
