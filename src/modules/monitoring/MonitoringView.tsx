import { useEffect, useState, useRef } from 'react';
import { useQueue } from '@/context/QueueContext';
import { formatTime } from '@/data/mockData';
import { Accessibility, Volume2, VolumeX, Maximize2, Minimize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MonitoringView() {
  const { waitingQueue, servingQueue, announcements, counters } = useQueue();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [announcementIndex, setAnnouncementIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Update clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Rotate announcements
  useEffect(() => {
    const activeAnnouncements = announcements.filter((a) => a.isActive && a.showOnDisplay);
    if (activeAnnouncements.length <= 1) return;
    
    const timer = setInterval(() => {
      setAnnouncementIndex((prev) => (prev + 1) % activeAnnouncements.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [announcements]);

  // Fullscreen handler
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const nowServing = servingQueue[0];
  const nextInLine = waitingQueue.slice(0, 5);
  const activeAnnouncements = announcements.filter((a) => a.isActive && a.showOnDisplay);
  const currentAnnouncement = activeAnnouncements[announcementIndex] || null;

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-background p-4 md:p-8"
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">
            CSFD Live Queue
          </h1>
          <p className="text-base md:text-lg text-muted-foreground mt-1">
            University of Makati — Center for Student Formation & Discipline
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <div className="text-3xl md:text-5xl font-bold mono">
              {formatTime(currentTime)}
            </div>
            <div className="text-sm text-muted-foreground">
              {currentTime.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setIsMuted(!isMuted)}
              className="h-10 w-10"
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={toggleFullscreen}
              className="h-10 w-10"
            >
              {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-180px)]">
        {/* Now Serving - Large */}
        <div className="card-umak-lg p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl md:text-2xl font-bold text-muted-foreground uppercase tracking-wider">
              Now Serving
            </h2>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm font-medium text-green-500">Live</span>
            </div>
          </div>
          
          <div className="flex-1 flex flex-col items-center justify-center">
            {nowServing ? (
              <>
                <div className="queue-number text-primary text-7xl md:text-8xl lg:text-9xl mb-6">
                  {nowServing.queueNumber}
                </div>
                <div className="flex items-center gap-3 mb-4">
                  {nowServing.specialAssistance !== 'none' && (
                    <div className="w-12 h-12 rounded-full bg-amber-500 flex items-center justify-center">
                      <Accessibility className="w-6 h-6 text-white" />
                    </div>
                  )}
                  <span className="text-2xl md:text-3xl font-medium">{nowServing.clientName}</span>
                </div>
                <div className="px-6 py-2 rounded-full bg-primary text-white text-xl font-bold">
                  Counter {nowServing.counterNumber}
                </div>
                {nowServing.assignedStaffName && (
                  <div className="mt-4 text-lg text-muted-foreground">
                    Serving: {nowServing.assignedStaffName}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center text-muted-foreground">
                <div className="text-8xl mb-6">—</div>
                <p className="text-2xl">No active transaction</p>
                <p className="text-lg mt-2">Waiting for next client</p>
              </div>
            )}
          </div>
        </div>

        {/* Next in Line & Announcements */}
        <div className="flex flex-col gap-6">
          {/* Next in Line */}
          <div className="card-umak-lg p-6 flex-1">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-muted-foreground uppercase tracking-wider">
                Next in Line
              </h2>
              <div className="w-3 h-3 rounded-full bg-blue-500" />
            </div>
            
            <div className="space-y-3">
              {nextInLine.length > 0 ? (
                nextInLine.map((queue, index) => (
                  <div
                    key={queue.id}
                    className="flex items-center justify-between p-4 rounded-xl bg-secondary/50"
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-3xl font-bold text-primary">
                        {queue.queueNumber}
                      </span>
                      {queue.specialAssistance !== 'none' && (
                        <Accessibility className="w-5 h-5 text-amber-500" />
                      )}
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium">{queue.clientName}</span>
                      <span className="block text-xs text-muted-foreground">
                        {index === 0 ? 'Next' : `~${index * 10} min`}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <p className="text-lg">No waiting clients</p>
                </div>
              )}
            </div>
          </div>

          {/* Announcements */}
          <div className="card-umak-lg p-6 flex-1">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-muted-foreground uppercase tracking-wider">
                Announcements
              </h2>
              <div className="w-3 h-3 rounded-full bg-amber-500" />
            </div>
            
            <div className="h-full flex flex-col justify-center">
              {currentAnnouncement ? (
                <div className="animate-fade-in">
                  <h3 className="text-xl font-bold mb-3">
                    {currentAnnouncement.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {currentAnnouncement.message}
                  </p>
                </div>
              ) : (
                <div className="text-center text-muted-foreground">
                  <p>No active announcements</p>
                </div>
              )}
            </div>
            
            {/* Indicators */}
            {activeAnnouncements.length > 1 && (
              <div className="flex justify-center gap-2 mt-4">
                {activeAnnouncements.map((_, index) => (
                  <div
                    key={index}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      index === announcementIndex ? 'bg-primary' : 'bg-muted'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Counter Status */}
        <div className="card-umak-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-muted-foreground uppercase tracking-wider">
              Counter Status
            </h2>
            <div className="w-3 h-3 rounded-full bg-primary" />
          </div>
          
          <div className="space-y-4">
            {counters.map((counter) => (
              <div
                key={counter.id}
                className={`p-4 rounded-xl border-2 ${
                  counter.status === 'active'
                    ? 'border-green-500 bg-green-500/5'
                    : counter.status === 'idle'
                    ? 'border-gray-300 bg-gray-100/50'
                    : counter.status === 'paused'
                    ? 'border-yellow-500 bg-yellow-500/5'
                    : 'border-red-500 bg-red-500/5'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-lg">{counter.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {counter.assignedStaffName || 'Unassigned'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        counter.status === 'active'
                          ? 'bg-green-500 text-white'
                          : counter.status === 'idle'
                          ? 'bg-gray-400 text-white'
                          : counter.status === 'paused'
                          ? 'bg-yellow-500 text-white'
                          : 'bg-red-500 text-white'
                      }`}
                    >
                      {counter.status.charAt(0).toUpperCase() + counter.status.slice(1)}
                    </div>
                    {counter.currentQueueNumber && (
                      <div className="text-sm font-bold text-primary mt-1">
                        {counter.currentQueueNumber}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 text-center text-sm text-muted-foreground">
        Need help? Approach the front desk or call our hotline.
      </div>
    </div>
  );
}
