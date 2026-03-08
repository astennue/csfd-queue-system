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
// Mock Users for Authentication
// ============================================

export const mockUsers: User[] = [
  {
    id: '1',
    email: 'superadmin@umak.edu.ph',
    password: 'admin123',
    firstName: 'Super',
    lastName: 'Admin',
    role: 'super_admin',
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    lastLogin: new Date(),
  },
  {
    id: '2',
    email: 'director@umak.edu.ph',
    password: 'director123',
    firstName: 'Maria',
    lastName: 'Santos',
    role: 'center_director',
    isActive: true,
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-01-15'),
    lastLogin: new Date(),
  },
  {
    id: '3',
    email: 'staff@umak.edu.ph',
    password: 'staff123',
    firstName: 'Juan',
    lastName: 'Dela Cruz',
    role: 'admin_staff',
    isActive: true,
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-02-01'),
    lastLogin: new Date(),
  },
  {
    id: '4',
    email: 'student@umak.edu.ph',
    password: 'student123',
    firstName: 'Anna',
    lastName: 'Reyes',
    role: 'student_assistant',
    isActive: true,
    createdAt: new Date('2024-03-01'),
    updatedAt: new Date('2024-03-01'),
    lastLogin: new Date(),
  },
  {
    id: '5',
    email: 'lvs@umak.edu.ph',
    password: 'lvs123',
    firstName: 'Carlos',
    lastName: 'Garcia',
    role: 'lvs',
    isActive: true,
    createdAt: new Date('2024-03-15'),
    updatedAt: new Date('2024-03-15'),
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
    assignedStaffName: 'Juan Dela Cruz',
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
    assignedStaffName: 'Anna Reyes',
  },
  {
    id: 'c3',
    number: 3,
    name: 'Counter 3',
    status: 'paused',
    assignedStaffId: '5',
    assignedStaffName: 'Carlos Garcia',
  },
  {
    id: 'c4',
    number: 4,
    name: 'Counter 4',
    status: 'offline',
  },
];

// ============================================
// Mock Announcements
// ============================================

export const mockAnnouncements: Announcement[] = [
  {
    id: 'a1',
    title: 'System Maintenance',
    message: 'The queueing system will undergo maintenance tonight from 6:00 PM to 8:00 PM.',
    isPinned: true,
    showOnDisplay: true,
    createdBy: '1',
    createdByName: 'Super Admin',
    createdAt: new Date(),
    isActive: true,
  },
  {
    id: 'a2',
    title: 'New Service Available',
    message: 'We now offer online appointment scheduling for Good Moral Certificate requests.',
    isPinned: false,
    showOnDisplay: true,
    createdBy: '2',
    createdByName: 'Maria Santos',
    createdAt: new Date(Date.now() - 86400000),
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
      assignedStaffName: 'Juan Dela Cruz',
      startedAt: new Date(),
    }),
    ...(status === 'completed' && {
      counterId: 'c1',
      counterNumber: 1,
      assignedStaffId: '3',
      assignedStaffName: 'Juan Dela Cruz',
      startedAt: new Date(Date.now() - 1800000),
      completedAt: new Date(),
    }),
    ...(status === 'hold' && {
      counterId: 'c1',
      counterNumber: 1,
      assignedStaffId: '3',
      assignedStaffName: 'Juan Dela Cruz',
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
