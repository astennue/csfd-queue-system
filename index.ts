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
  AlertCircle,
  Mic,
  Volume2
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
    endTransaction,
    broadcastIntercom
  } = useQueue();
  const { user } = useAuth();
  const [selectedQueue, setSelectedQueue] = useState<QueueEntry | null>(null);
  const [holdReason, setHoldReason] = useState('');
  const [holdDialogOpen, setHoldDialogOpen] = useState(false);
  const [callDialogOpen, setCallDialogOpen] = useState(false);

  // Get the counter assigned to current user
  const myCounter = counters.find((c) => c.assignedStaffId === user?.id);
  
  // Get queues being served by current user
  const myServingQueue = servingQueue.filter((q) => q.assignedStaffId === user?.id);
  
  // Get available counters (idle and assigned to current user, or any idle)
  const getAvailableCounter = () => {
    // First priority: counter assigned to current user that's idle
    const myIdleCounter = counters.find(
      (c) => c.assignedStaffId === user?.id && c.status === 'idle'
    );
    if (myIdleCounter) return myIdleCounter;
    
    // Second priority: any idle counter
    return counters.find((c) => c.status === 'idle');
  };

  const handleStart = (queue: QueueEntry) => {
    const counter = getAvailableCounter();

    if (!counter) {
      toast.error('No available counter. Please wait or ask admin to free up a counter.');
      return;
    }

    startTransaction(queue.id, counter.id, user?.id || '', `${user?.firstName} ${user?.lastName}`);
    toast.success(`Started serving ${queue.queueNumber} at ${counter.name}`);
    
    // Auto-announce via intercom
    broadcastIntercom(`Queue number ${queue.queueNumber}, please proceed to ${counter.name}`);
  };

  const handleCallClient = (queue: QueueEntry) => {
    const counter = counters.find((c) => c.id === queue.counterId);
    if (counter) {
      broadcastIntercom(`Queue number ${queue.queueNumber}, please proceed to ${counter.name}`);
      toast.success(`Calling ${queue.queueNumber} to ${counter.name}`);
    }
    setCallDialogOpen(false);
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

  const availableCounter = getAvailableCounter();

  return (
    <Card className="card-umak">
      <CardHeader>
        <CardTitle className="text-xl flex items-center gap-2 font-display">
          <FileText className="w-5 h-5" />
          Transaction Panel
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {/* My Counter Info */}
          {myCounter && (
            <div className="p-3 rounded-xl bg-primary/5 border border-primary/20">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-muted-foreground">My Counter</div>
                  <div className="font-bold text-lg">{myCounter.name}</div>
                </div>
                <Badge variant={myCounter.status === 'active' ? 'default' : 'secondary'}>
                  {myCounter.status}
                </Badge>
              </div>
            </div>
          )}

          {/* My Current Transactions */}
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-3">
              My Current Transactions ({myServingQueue.length})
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
                      <div className="flex gap-2">
                        <Dialog open={callDialogOpen} onOpenChange={setCallDialogOpen}>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" className="gap-2">
                              <Volume2 className="w-4 h-4" />
                              Call
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Call Client</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <p>Broadcast message for {queue.queueNumber}?</p>
                              <div className="flex gap-2">
                                <Button variant="outline" className="flex-1" onClick={() => setCallDialogOpen(false)}>
                                  Cancel
                                </Button>
                                <Button className="flex-1 gap-2" onClick={() => handleCallClient(queue)}>
                                  <Mic className="w-4 h-4" />
                                  Broadcast
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                        <Badge variant="default">Serving</Badge>
                      </div>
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
                      disabled={!availableCounter}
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
                {availableCounter 
                  ? `Available: ${availableCounter.name}` 
                  : 'No counters available'}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
