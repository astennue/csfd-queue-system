import { useEffect, useState } from 'react';
import { useQueue } from '@/context/QueueContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  CheckCircle, 
  PauseCircle, 
  Clock, 
  Monitor,
  ArrowRight,
  RefreshCw
} from 'lucide-react';
import { ServiceTypeLabels } from '@/types';

export default function DashboardSection() {
  const { 
    waitingQueue, 
    servingQueue, 
    holdQueue, 
    completedToday, 
    counters,
    lastUpdate,
    refreshData 
  } = useQueue();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const stats = [
    {
      title: 'Waiting',
      value: waitingQueue.length,
      icon: Users,
      color: 'text-yellow-500',
      bgColor: 'bg-yellow-500/10',
    },
    {
      title: 'Serving',
      value: servingQueue.length,
      icon: Monitor,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'On Hold',
      value: holdQueue.length,
      icon: PauseCircle,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
    },
    {
      title: 'Completed Today',
      value: completedToday.length,
      icon: CheckCircle,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
  ];

  // Counter statistics (for future use)
  void counters;

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="card-umak">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold mt-1">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl ${stat.bgColor} flex items-center justify-center`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Current Queue Status */}
        <Card className="card-umak lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl">Current Queue Status</CardTitle>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">
                Last updated: {lastUpdate.toLocaleTimeString()}
              </span>
              <Button variant="ghost" size="icon" onClick={refreshData} className="h-8 w-8">
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Now Serving */}
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-3">Now Serving</h4>
                {servingQueue.length > 0 ? (
                  <div className="space-y-2">
                    {servingQueue.map((queue) => (
                      <div
                        key={queue.id}
                        className="flex items-center justify-between p-4 rounded-xl bg-primary/5 border border-primary/20"
                      >
                        <div className="flex items-center gap-4">
                          <div className="text-3xl font-bold text-primary">
                            {queue.queueNumber}
                          </div>
                          <div>
                            <div className="font-medium">{queue.clientName}</div>
                            <div className="text-sm text-muted-foreground">
                              {ServiceTypeLabels[queue.serviceType]}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant="default">Counter {queue.counterNumber}</Badge>
                          <div className="text-sm text-muted-foreground mt-1">
                            {queue.assignedStaffName}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center text-muted-foreground bg-secondary/30 rounded-xl">
                    No active transactions
                  </div>
                )}
              </div>

              {/* Waiting Queue */}
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-3">
                  Waiting ({waitingQueue.length})
                </h4>
                {waitingQueue.length > 0 ? (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {waitingQueue.slice(0, 5).map((queue) => (
                      <div
                        key={queue.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-secondary/30"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl font-bold">{queue.queueNumber}</span>
                          <span className="text-sm">{queue.clientName}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {ServiceTypeLabels[queue.serviceType]}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-muted-foreground bg-secondary/30 rounded-xl">
                    No waiting clients
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Side Panel */}
        <div className="space-y-6">
          {/* Counter Status */}
          <Card className="card-umak">
            <CardHeader>
              <CardTitle className="text-xl">Counter Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {counters.map((counter) => (
                  <div
                    key={counter.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-secondary/30"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-3 h-3 rounded-full ${
                          counter.status === 'active'
                            ? 'bg-green-500'
                            : counter.status === 'idle'
                            ? 'bg-gray-400'
                            : counter.status === 'paused'
                            ? 'bg-yellow-500'
                            : 'bg-red-500'
                        }`}
                      />
                      <div>
                        <div className="font-medium text-sm">{counter.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {counter.assignedStaffName || 'Unassigned'}
                        </div>
                      </div>
                    </div>
                    <Badge
                      variant={
                        counter.status === 'active'
                          ? 'default'
                          : counter.status === 'idle'
                          ? 'secondary'
                          : 'outline'
                      }
                    >
                      {counter.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="card-umak">
            <CardHeader>
              <CardTitle className="text-xl">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-between"
                  onClick={() => document.querySelector('[data-value="counters"]')?.dispatchEvent(new Event('click'))}
                >
                  Manage Counters
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-between"
                  onClick={() => document.querySelector('[data-value="transactions"]')?.dispatchEvent(new Event('click'))}
                >
                  View History
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-between"
                  onClick={() => document.querySelector('[data-value="statistics"]')?.dispatchEvent(new Event('click'))}
                >
                  View Statistics
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Current Time */}
          <Card className="card-umak bg-primary text-primary-foreground">
            <CardContent className="p-6 text-center">
              <Clock className="w-8 h-8 mx-auto mb-2 opacity-80" />
              <div className="text-3xl font-bold mono">
                {currentTime.toLocaleTimeString('en-US', { hour12: true })}
              </div>
              <div className="text-sm opacity-80 mt-1">
                {currentTime.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
