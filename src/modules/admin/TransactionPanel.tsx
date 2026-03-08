import { useState } from 'react';
import { useQueue } from '@/context/QueueContext';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  Play, 
  Pause, 
  CheckCircle, 
  User, 
  Mail, 
  FileText, 
  Clock,
  Accessibility,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { ServiceTypeLabels, SpecialAssistanceLabels } from '@/types';
import type { QueueEntry } from '@/types';

export default function TransactionPanel() {
  const { 
    waitingQueue, 
    servingQueue, 
    holdQueue,
    counters,
    startTransaction, 
    holdTransaction, 
    resumeTransaction, 
    endTransaction 
  } = useQueue();
  const { user } = useAuth();
  const [selectedQueue, setSelectedQueue] = useState<QueueEntry | null>(null);
  const [holdReason, setHoldReason] = useState('');
  const [holdDialogOpen, setHoldDialogOpen] = useState(false);

  const handleStart = (queue: QueueEntry) => {
    // Find available counter
    const availableCounter = counters.find((c) => c.status === 'idle' && c.assignedStaffId === user?.id);
    const anyIdleCounter = counters.find((c) => c.status === 'idle');
    const counter = availableCounter || anyIdleCounter;

    if (!counter) {
      toast.error('No available counter. Please free up a counter first.');
      return;
    }

    startTransaction(queue.id, counter.id, user?.id || '', `${user?.firstName} ${user?.lastName}`);
    toast.success(`Started serving ${queue.queueNumber} at ${counter.name}`);
  };

  const handleHold = () => {
    if (selectedQueue) {
      holdTransaction(selectedQueue.id, holdReason);
      toast.success(`${selectedQueue.queueNumber} put on hold`);
      setHoldDialogOpen(false);
      setHoldReason('');
      setSelectedQueue(null);
    }
  };

  const handleResume = (queue: QueueEntry) => {
    resumeTransaction(queue.id);
    toast.success(`${queue.queueNumber} resumed`);
  };

  const handleEnd = (queue: QueueEntry) => {
    endTransaction(queue.id);
    toast.success(`${queue.queueNumber} completed`);
  };

  const myServingQueue = servingQueue.filter((q) => q.assignedStaffId === user?.id);
  const availableCounters = counters.filter((c) => c.status === 'idle');

  return (
    <Card className="card-umak">
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2">
          <FileText className="w-5 h-5" />
          Transaction Panel
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* My Current Transaction */}
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3">
              My Current Transaction
            </h4>
            {myServingQueue.length > 0 ? (
              <div className="space-y-3">
                {myServingQueue.map((queue) => (
                  <div
                    key={queue.id}
                    className="p-4 rounded-xl bg-primary/5 border border-primary/20"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-2xl font-bold text-primary">
                        {queue.queueNumber}
                      </div>
                      <Badge variant="default">Serving</Badge>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <User className="w-4 h-4 text-muted-foreground" />
                        {queue.clientName}
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="w-4 h-4 text-muted-foreground" />
                        {queue.email}
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        {ServiceTypeLabels[queue.serviceType]}
                      </div>
                      {queue.specialAssistance !== 'none' && (
                        <div className="flex items-center gap-2 text-sm">
                          <Accessibility className="w-4 h-4 text-amber-500" />
                          {SpecialAssistanceLabels[queue.specialAssistance]}
                        </div>
                      )}
                      {queue.startedAt && (
                        <div className="flex items-center gap-2 text-sm">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          Started: {new Date(queue.startedAt).toLocaleTimeString()}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Dialog open={holdDialogOpen} onOpenChange={setHoldDialogOpen}>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 gap-2"
                            onClick={() => setSelectedQueue(queue)}
                          >
                            <Pause className="w-4 h-4" />
                            Hold
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Put on Hold</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <p className="text-sm text-muted-foreground">
                              Why are you putting {queue.queueNumber} on hold?
                            </p>
                            <Textarea
                              placeholder="Enter reason (e.g., waiting for documents)..."
                              value={holdReason}
                              onChange={(e) => setHoldReason(e.target.value)}
                            />
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                className="flex-1"
                                onClick={() => setHoldDialogOpen(false)}
                              >
                                Cancel
                              </Button>
                              <Button className="flex-1" onClick={handleHold}>
                                Confirm Hold
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Button
                        size="sm"
                        className="flex-1 gap-2"
                        onClick={() => handleEnd(queue)}
                      >
                        <CheckCircle className="w-4 h-4" />
                        Complete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center text-muted-foreground bg-secondary/30 rounded-xl">
                <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>No active transaction</p>
                <p className="text-sm">Select a queue to start serving</p>
              </div>
            )}
          </div>

          {/* On Hold */}
          {holdQueue.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-muted-foreground mb-3">
                On Hold ({holdQueue.length})
              </h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {holdQueue.map((queue) => (
                  <div
                    key={queue.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-orange-500/5 border border-orange-500/20"
                  >
                    <div>
                      <div className="font-medium">{queue.queueNumber}</div>
                      <div className="text-xs text-muted-foreground">{queue.clientName}</div>
                      {queue.holdReason && (
                        <div className="text-xs text-orange-500 mt-1">{queue.holdReason}</div>
                      )}
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-2"
                      onClick={() => handleResume(queue)}
                    >
                      <Play className="w-3 h-3" />
                      Resume
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Waiting Queue */}
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3">
              Waiting Queue ({waitingQueue.length})
            </h4>
            {waitingQueue.length > 0 ? (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {waitingQueue.map((queue) => (
                  <div
                    key={queue.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-secondary/30"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold">{queue.queueNumber}</span>
                      <div>
                        <div className="text-sm font-medium">{queue.clientName}</div>
                        <div className="text-xs text-muted-foreground">
                          {ServiceTypeLabels[queue.serviceType]}
                        </div>
                      </div>
                      {queue.specialAssistance !== 'none' && (
                        <Accessibility className="w-4 h-4 text-amber-500" />
                      )}
                    </div>
                    <Button
                      size="sm"
                      className="gap-2"
                      onClick={() => handleStart(queue)}
                      disabled={myServingQueue.length > 0 || availableCounters.length === 0}
                    >
                      <Play className="w-3 h-3" />
                      Start
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-muted-foreground bg-secondary/30 rounded-xl">
                No waiting clients
              </div>
            )}
          </div>

          {/* Counter Status */}
          <div className="p-3 rounded-xl bg-secondary/30">
            <div className="flex items-center gap-2 text-sm">
              <AlertCircle className="w-4 h-4 text-muted-foreground" />
              <span className="text-muted-foreground">
                Available counters: {availableCounters.length}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
