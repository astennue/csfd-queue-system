import { useState } from 'react';
import { useQueue } from '@/context/QueueContext';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  Monitor, 
  Power, 
  PauseCircle, 
  PlayCircle,
  ArrowRightLeft,
  Plus,
  Trash2,
  Edit2,
  Shield
} from 'lucide-react';
import { toast } from 'sonner';
import type { Counter } from '@/types';
import { mockUsers } from '@/data/mockData';

export default function CounterManagement() {
  const { 
    counters, 
    assignStaffToCounter, 
    setCounterStatus, 
    waitingQueue,
    addCounter,
    removeCounter,
    updateCounter
  } = useQueue();
  const { isSuperAdmin } = useAuth();
  
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCounter, setEditingCounter] = useState<Counter | null>(null);
  const [newCounterName, setNewCounterName] = useState('');
  const [editCounterName, setEditCounterName] = useState('');

  const handleAssignStaff = (counterId: string, staffId: string) => {
    const staff = mockUsers.find((u) => u.id === staffId);
    if (staff) {
      assignStaffToCounter(counterId, staffId, `${staff.firstName} ${staff.lastName}`);
      toast.success(`Assigned ${staff.firstName} ${staff.lastName} to counter`);
    }
  };

  const handleSetStatus = (counterId: string, status: Counter['status']) => {
    setCounterStatus(counterId, status);
    toast.success(`Counter status updated to ${status}`);
  };

  const handleAddCounter = () => {
    if (!newCounterName.trim()) {
      toast.error('Please enter a counter name');
      return;
    }
    const counter = addCounter(newCounterName.trim());
    toast.success(`Added ${counter.name}`);
    setNewCounterName('');
    setIsAddDialogOpen(false);
  };

  const handleRemoveCounter = (counterId: string, counterName: string) => {
    const counter = counters.find((c) => c.id === counterId);
    if (counter?.currentQueueId) {
      toast.error('Cannot remove counter with active transaction');
      return;
    }
    if (confirm(`Are you sure you want to remove ${counterName}?`)) {
      removeCounter(counterId);
      toast.success(`${counterName} removed`);
    }
  };

  const handleEditCounter = () => {
    if (!editingCounter) return;
    if (!editCounterName.trim()) {
      toast.error('Please enter a counter name');
      return;
    }
    updateCounter(editingCounter.id, { name: editCounterName.trim() });
    toast.success('Counter name updated');
    setEditCounterName('');
    setEditingCounter(null);
    setIsEditDialogOpen(false);
  };

  const openEditDialog = (counter: Counter) => {
    setEditingCounter(counter);
    setEditCounterName(counter.name);
    setIsEditDialogOpen(true);
  };

  const availableStaff = mockUsers.filter(
    (u) => u.isActive && !counters.some((c) => c.assignedStaffId === u.id)
  );

  return (
    <Card className="card-umak">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-xl flex items-center gap-2">
          <Monitor className="w-5 h-5" />
          Counter Management
        </CardTitle>
        {isSuperAdmin() && (
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-2">
                <Plus className="w-4 h-4" />
                Add Counter
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Counter</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="counterName">Counter Name</Label>
                  <Input
                    id="counterName"
                    placeholder="e.g., Counter 5, Information Desk"
                    value={newCounterName}
                    onChange={(e) => setNewCounterName(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter a descriptive name for the new counter
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button className="flex-1" onClick={handleAddCounter}>
                    Add Counter
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {counters.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Monitor className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No counters configured</p>
              {isSuperAdmin() && <p className="text-sm">Add a counter to get started</p>}
            </div>
          )}
          
          {counters.map((counter) => (
            <div
              key={counter.id}
              className={`p-4 rounded-xl border-2 ${
                counter.status === 'active'
                  ? 'border-green-500/30 bg-green-500/5'
                  : counter.status === 'idle'
                  ? 'border-gray-300 bg-secondary/30'
                  : counter.status === 'paused'
                  ? 'border-yellow-500/30 bg-yellow-500/5'
                  : 'border-red-500/30 bg-red-500/5'
              }`}
            >
              {/* Counter Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-4 h-4 rounded-full ${
                      counter.status === 'active'
                        ? 'bg-green-500 animate-pulse'
                        : counter.status === 'idle'
                        ? 'bg-gray-400'
                        : counter.status === 'paused'
                        ? 'bg-yellow-500'
                        : 'bg-red-500'
                    }`}
                  />
                  <div>
                    <div className="font-bold text-lg">{counter.name}</div>
                    <div className="text-xs text-muted-foreground">
                      Status: <span className="capitalize">{counter.status}</span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-1">
                  {/* Status Actions */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => handleSetStatus(counter.id, 'active')}
                    disabled={counter.status === 'active'}
                    title="Set Active"
                  >
                    <PlayCircle className="w-4 h-4 text-green-500" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => handleSetStatus(counter.id, 'paused')}
                    disabled={counter.status === 'paused'}
                    title="Set Paused"
                  >
                    <PauseCircle className="w-4 h-4 text-yellow-500" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => handleSetStatus(counter.id, 'offline')}
                    disabled={counter.status === 'offline'}
                    title="Set Offline"
                  >
                    <Power className="w-4 h-4 text-red-500" />
                  </Button>
                  
                  {isSuperAdmin() && (
                    <>
                      <div className="w-px h-6 bg-border mx-1" />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openEditDialog(counter)}
                        title="Edit Counter"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={() => handleRemoveCounter(counter.id, counter.name)}
                        disabled={counter.currentQueueId !== undefined}
                        title="Remove Counter"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </>
                  )}
                </div>
              </div>

              {/* Staff Assignment */}
              <div className="mb-4">
                <label className="text-sm text-muted-foreground mb-2 block">
                  Assigned Staff
                </label>
                <Select
                  value={counter.assignedStaffId || 'unassigned'}
                  onValueChange={(value) =>
                    value === 'unassigned'
                      ? assignStaffToCounter(counter.id, '', '')
                      : handleAssignStaff(counter.id, value)
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select staff" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unassigned">Unassigned</SelectItem>
                    {availableStaff.map((staff) => (
                      <SelectItem key={staff.id} value={staff.id}>
                        {staff.firstName} {staff.lastName} ({staff.role})
                      </SelectItem>
                    ))}
                    {counter.assignedStaffId && (
                      <SelectItem value={counter.assignedStaffId}>
                        {counter.assignedStaffName} (Current)
                      </SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Current Queue */}
              {counter.currentQueueNumber && (
                <div className="p-3 rounded-lg bg-background border">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs text-muted-foreground">Current Queue</div>
                      <div className="text-xl font-bold text-primary">
                        {counter.currentQueueNumber}
                      </div>
                      <div className="text-sm">{counter.currentClientName}</div>
                    </div>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-2"
                        >
                          <ArrowRightLeft className="w-4 h-4" />
                          Transfer
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Transfer to Another Counter</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <p className="text-sm text-muted-foreground">
                            Select a counter to transfer {counter.currentQueueNumber}
                          </p>
                          <div className="space-y-2">
                            {counters
                              .filter((c) => c.id !== counter.id && c.status !== 'offline')
                              .map((c) => (
                                <Button
                                  key={c.id}
                                  variant="outline"
                                  className="w-full justify-between"
                                  onClick={() => {
                                    toast.success(
                                      `Transferred to ${c.name}`
                                    );
                                  }}
                                >
                                  <span>{c.name}</span>
                                  <Badge
                                    variant={c.status === 'active' ? 'default' : 'secondary'}
                                  >
                                    {c.status}
                                  </Badge>
                                </Button>
                              ))}
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              )}

              {/* Next in Queue */}
              {counter.status === 'idle' && waitingQueue.length > 0 && (
                <div className="mt-3 p-3 rounded-lg bg-primary/5 border border-primary/20">
                  <div className="text-xs text-muted-foreground mb-2">Next Available</div>
                  <div className="flex items-center justify-between">
                    <div className="font-bold">{waitingQueue[0].queueNumber}</div>
                    <div className="text-sm">{waitingQueue[0].clientName}</div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Edit Counter Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Counter</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="editCounterName">Counter Name</Label>
                <Input
                  id="editCounterName"
                  placeholder="Enter counter name"
                  value={editCounterName}
                  onChange={(e) => setEditCounterName(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="flex-1" onClick={() => setIsEditDialogOpen(false)}>
                  Cancel
                </Button>
                <Button className="flex-1" onClick={handleEditCounter}>
                  Save Changes
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Super Admin Info */}
        {isSuperAdmin() && counters.length > 0 && (
          <div className="mt-6 p-4 rounded-xl bg-secondary/30">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Shield className="w-4 h-4" />
              <span>As Super Admin, you can add, remove, and rename counters</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
