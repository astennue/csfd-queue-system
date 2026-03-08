import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { 
  QueueEntry, 
  Counter, 
  QueueFormData, 
  Announcement,
  TransactionFilter 
} from '@/types';
import { 
  generateTransactionCode, 
  generateQueueNumber,
  mockCounters,
  mockAnnouncements,
  createMockQueueEntry 
} from '@/data/mockData';

interface QueueContextType {
  // Queue entries
  queueEntries: QueueEntry[];
  currentQueue: QueueEntry | null;
  waitingQueue: QueueEntry[];
  servingQueue: QueueEntry[];
  holdQueue: QueueEntry[];
  completedToday: QueueEntry[];
  
  // Counters
  counters: Counter[];
  
  // Announcements
  announcements: Announcement[];
  
  // Actions
  createQueueEntry: (formData: QueueFormData) => QueueEntry;
  startTransaction: (queueId: string, counterId: string, staffId: string, staffName: string) => void;
  holdTransaction: (queueId: string, reason?: string) => void;
  resumeTransaction: (queueId: string) => void;
  endTransaction: (queueId: string) => void;
  cancelQueue: (queueId: string) => void;
  transferToCounter: (queueId: string, newCounterId: string) => void;
  
  // Counter management
  assignStaffToCounter: (counterId: string, staffId: string, staffName: string) => void;
  setCounterStatus: (counterId: string, status: Counter['status']) => void;
  addCounter: (name: string) => Counter;
  removeCounter: (counterId: string) => void;
  updateCounter: (counterId: string, updates: Partial<Counter>) => void;
  
  // Announcements
  createAnnouncement: (announcement: Omit<Announcement, 'id' | 'createdAt'>) => void;
  updateAnnouncement: (id: string, updates: Partial<Announcement>) => void;
  deleteAnnouncement: (id: string) => void;
  
  // Filtering
  filterTransactions: (filter: TransactionFilter) => QueueEntry[];
  
  // Stats
  getTodayStats: () => { total: number; avgWaitTime: number; byService: Record<string, number> };
  getWeeklyStats: () => { total: number; avgWaitTime: number };
  getMonthlyStats: () => { total: number; avgWaitTime: number };
  getQuarterlyStats: (quarter: number, year: number) => { total: number; avgWaitTime: number };
  
  // Real-time
  lastUpdate: Date;
  refreshData: () => void;
  
  // Intercom
  intercomMessage: string | null;
  broadcastIntercom: (message: string) => void;
  clearIntercom: () => void;
}

const QueueContext = createContext<QueueContextType | undefined>(undefined);

export function QueueProvider({ children }: { children: React.ReactNode }) {
  const [queueEntries, setQueueEntries] = useState<QueueEntry[]>([]);
  const [counters, setCounters] = useState<Counter[]>(mockCounters);
  const [announcements, setAnnouncements] = useState<Announcement[]>(mockAnnouncements);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [intercomMessage, setIntercomMessage] = useState<string | null>(null);

  // Initialize with some mock data
  useEffect(() => {
    const mockEntries = [
      createMockQueueEntry('waiting'),
      createMockQueueEntry('waiting'),
      createMockQueueEntry('serving'),
      createMockQueueEntry('completed'),
    ];
    setQueueEntries(mockEntries);
  }, []);

  // Auto-refresh simulation (in production, this would be WebSocket)
  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date());
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const refreshData = useCallback(() => {
    setLastUpdate(new Date());
  }, []);

  // Intercom functions
  const broadcastIntercom = useCallback((message: string) => {
    setIntercomMessage(message);
    // Auto-clear after 10 seconds
    setTimeout(() => {
      setIntercomMessage(null);
    }, 10000);
  }, []);

  const clearIntercom = useCallback(() => {
    setIntercomMessage(null);
  }, []);

  // Derived state
  const waitingQueue = queueEntries.filter((q) => q.status === 'waiting');
  const servingQueue = queueEntries.filter((q) => q.status === 'serving');
  const holdQueue = queueEntries.filter((q) => q.status === 'hold');
  const completedToday = queueEntries.filter((q) => {
    if (q.status !== 'completed' || !q.completedAt) return false;
    const today = new Date();
    const completed = new Date(q.completedAt);
    return (
      completed.getDate() === today.getDate() &&
      completed.getMonth() === today.getMonth() &&
      completed.getFullYear() === today.getFullYear()
    );
  });

  const createQueueEntry = useCallback((formData: QueueFormData): QueueEntry => {
    const newEntry: QueueEntry = {
      id: crypto.randomUUID(),
      queueNumber: generateQueueNumber(),
      transactionCode: generateTransactionCode(),
      clientName: `${formData.firstName} ${formData.lastName}`,
      email: formData.email,
      serviceType: formData.serviceType,
      specialAssistance: formData.specialAssistance,
      specialAssistanceDetails: formData.specialAssistanceDetails,
      status: 'waiting',
      createdAt: new Date(),
      estimatedTime: 15, // minutes
    };

    setQueueEntries((prev) => [...prev, newEntry]);
    setLastUpdate(new Date());
    return newEntry;
  }, []);

  const startTransaction = useCallback((
    queueId: string, 
    counterId: string, 
    staffId: string, 
    staffName: string
  ) => {
    const counter = counters.find((c) => c.id === counterId);
    
    setQueueEntries((prev) =>
      prev.map((q) =>
        q.id === queueId
          ? {
              ...q,
              status: 'serving',
              counterId,
              counterNumber: counter?.number,
              assignedStaffId: staffId,
              assignedStaffName: staffName,
              startedAt: new Date(),
            }
          : q
      )
    );

    setCounters((prev) =>
      prev.map((c) =>
        c.id === counterId
          ? {
              ...c,
              status: 'active',
              currentQueueId: queueId,
              currentQueueNumber: queueEntries.find((q) => q.id === queueId)?.queueNumber,
              currentClientName: queueEntries.find((q) => q.id === queueId)?.clientName,
            }
          : c
      )
    );

    setLastUpdate(new Date());
  }, [counters, queueEntries]);

  const holdTransaction = useCallback((queueId: string, reason?: string) => {
    setQueueEntries((prev) =>
      prev.map((q) =>
        q.id === queueId
          ? { ...q, status: 'hold', holdAt: new Date(), holdReason: reason }
          : q
      )
    );
    setLastUpdate(new Date());
  }, []);

  const resumeTransaction = useCallback((queueId: string) => {
    setQueueEntries((prev) =>
      prev.map((q) =>
        q.id === queueId ? { ...q, status: 'serving', holdAt: undefined, holdReason: undefined } : q
      )
    );
    setLastUpdate(new Date());
  }, []);

  const endTransaction = useCallback((queueId: string) => {
    const queue = queueEntries.find((q) => q.id === queueId);
    
    setQueueEntries((prev) =>
      prev.map((q) =>
        q.id === queueId ? { ...q, status: 'completed', completedAt: new Date() } : q
      )
    );

    // Clear counter
    if (queue?.counterId) {
      setCounters((prev) =>
        prev.map((c) =>
          c.id === queue.counterId
            ? {
                ...c,
                status: 'idle',
                currentQueueId: undefined,
                currentQueueNumber: undefined,
                currentClientName: undefined,
              }
            : c
        )
      );
    }

    setLastUpdate(new Date());
  }, [queueEntries]);

  const cancelQueue = useCallback((queueId: string) => {
    setQueueEntries((prev) =>
      prev.map((q) => (q.id === queueId ? { ...q, status: 'cancelled' } : q))
    );
    setLastUpdate(new Date());
  }, []);

  const transferToCounter = useCallback((queueId: string, newCounterId: string) => {
    const counter = counters.find((c) => c.id === newCounterId);
    
    setQueueEntries((prev) =>
      prev.map((q) =>
        q.id === queueId
          ? { ...q, counterId: newCounterId, counterNumber: counter?.number }
          : q
      )
    );
    setLastUpdate(new Date());
  }, [counters]);

  const assignStaffToCounter = useCallback((counterId: string, staffId: string, staffName: string) => {
    setCounters((prev) =>
      prev.map((c) =>
        c.id === counterId ? { ...c, assignedStaffId: staffId, assignedStaffName: staffName } : c
      )
    );
    setLastUpdate(new Date());
  }, []);

  const setCounterStatus = useCallback((counterId: string, status: Counter['status']) => {
    setCounters((prev) =>
      prev.map((c) => (c.id === counterId ? { ...c, status } : c))
    );
    setLastUpdate(new Date());
  }, []);

  const addCounter = useCallback((name: string): Counter => {
    const newCounter: Counter = {
      id: crypto.randomUUID(),
      number: counters.length + 1,
      name: name || `Counter ${counters.length + 1}`,
      status: 'idle',
    };
    setCounters((prev) => [...prev, newCounter]);
    setLastUpdate(new Date());
    return newCounter;
  }, [counters.length]);

  const removeCounter = useCallback((counterId: string) => {
    setCounters((prev) => prev.filter((c) => c.id !== counterId));
    setLastUpdate(new Date());
  }, []);

  const updateCounter = useCallback((counterId: string, updates: Partial<Counter>) => {
    setCounters((prev) =>
      prev.map((c) => (c.id === counterId ? { ...c, ...updates } : c))
    );
    setLastUpdate(new Date());
  }, []);

  const createAnnouncement = useCallback((announcement: Omit<Announcement, 'id' | 'createdAt'>) => {
    const newAnnouncement: Announcement = {
      ...announcement,
      id: crypto.randomUUID(),
      createdAt: new Date(),
    };
    setAnnouncements((prev) => [newAnnouncement, ...prev]);
    setLastUpdate(new Date());
  }, []);

  const updateAnnouncement = useCallback((id: string, updates: Partial<Announcement>) => {
    setAnnouncements((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...updates } : a))
    );
    setLastUpdate(new Date());
  }, []);

  const deleteAnnouncement = useCallback((id: string) => {
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    setLastUpdate(new Date());
  }, []);

  const filterTransactions = useCallback((filter: TransactionFilter): QueueEntry[] => {
    return queueEntries.filter((q) => {
      if (filter.startDate && new Date(q.createdAt) < filter.startDate) return false;
      if (filter.endDate && new Date(q.createdAt) > filter.endDate) return false;
      if (filter.serviceType && q.serviceType !== filter.serviceType) return false;
      if (filter.status && q.status !== filter.status) return false;
      if (filter.counterId && q.counterId !== filter.counterId) return false;
      if (filter.staffId && q.assignedStaffId !== filter.staffId) return false;
      if (filter.searchQuery) {
        const query = filter.searchQuery.toLowerCase();
        const matches =
          q.clientName.toLowerCase().includes(query) ||
          q.transactionCode.toLowerCase().includes(query) ||
          q.email.toLowerCase().includes(query);
        if (!matches) return false;
      }
      return true;
    });
  }, [queueEntries]);

  const getTodayStats = useCallback(() => {
    const today = new Date();
    const todayEntries = queueEntries.filter((q) => {
      const date = new Date(q.createdAt);
      return (
        date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear()
      );
    });

    const byService: Record<string, number> = {};
    todayEntries.forEach((q) => {
      byService[q.serviceType] = (byService[q.serviceType] || 0) + 1;
    });

    return {
      total: todayEntries.filter((q) => q.status === 'completed').length,
      avgWaitTime: 12, // Mock calculation
      byService,
    };
  }, [queueEntries]);

  const getWeeklyStats = useCallback(() => {
    return { total: 145, avgWaitTime: 15 };
  }, []);

  const getMonthlyStats = useCallback(() => {
    return { total: 580, avgWaitTime: 14 };
  }, []);

  const getQuarterlyStats = useCallback((_quarter: number, _year: number) => {
    return { total: 1740, avgWaitTime: 13 };
  }, []);

  return (
    <QueueContext.Provider
      value={{
        queueEntries,
        currentQueue: servingQueue[0] || null,
        waitingQueue,
        servingQueue,
        holdQueue,
        completedToday,
        counters,
        announcements,
        createQueueEntry,
        startTransaction,
        holdTransaction,
        resumeTransaction,
        endTransaction,
        cancelQueue,
        transferToCounter,
        assignStaffToCounter,
        setCounterStatus,
        addCounter,
        removeCounter,
        updateCounter,
        createAnnouncement,
        updateAnnouncement,
        deleteAnnouncement,
        filterTransactions,
        getTodayStats,
        getWeeklyStats,
        getMonthlyStats,
        getQuarterlyStats,
        lastUpdate,
        refreshData,
        intercomMessage,
        broadcastIntercom,
        clearIntercom,
      }}
    >
      {children}
    </QueueContext.Provider>
  );
}

export function useQueue() {
  const context = useContext(QueueContext);
  if (context === undefined) {
    throw new Error('useQueue must be used within a QueueProvider');
  }
  return context;
}
