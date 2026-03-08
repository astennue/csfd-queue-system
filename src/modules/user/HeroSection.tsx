import { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useQueue } from '@/context/QueueContext';
import { formatTime } from '@/data/mockData';
import { Accessibility, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [announcementIndex, setAnnouncementIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const { waitingQueue, servingQueue, announcements } = useQueue();

  // Update clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Rotate announcements
  useEffect(() => {
    if (announcements.length <= 1) return;
    const timer = setInterval(() => {
      setAnnouncementIndex((prev) => (prev + 1) % announcements.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [announcements.length]);

  // Entrance animation
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.registerPlugin(ScrollTrigger);

      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });

      // Header animation
      tl.fromTo(
        headerRef.current,
        { y: -30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6 }
      );

      // Cards animation
      const cards = cardsRef.current?.querySelectorAll('.queue-card');
      if (cards) {
        tl.fromTo(
          cards,
          { y: 60, scale: 0.96, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.9, stagger: 0.12 },
          '-=0.3'
        );
      }

      // Scroll-driven exit animation
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: '+=130%',
        pin: true,
        scrub: 0.6,
        onUpdate: (self) => {
          const progress = self.progress;
          
          if (progress > 0.7) {
            const exitProgress = (progress - 0.7) / 0.3;
            gsap.set(cardsRef.current, {
              y: -exitProgress * 18 * window.innerHeight / 100,
              opacity: 1 - exitProgress * 0.75,
            });
            gsap.set(headerRef.current, {
              x: -exitProgress * 10 * window.innerWidth / 100,
              opacity: 1 - exitProgress * 0.8,
            });
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const nowServing = servingQueue[0];
  const nextInLine = waitingQueue.slice(0, 3);
  const activeAnnouncements = announcements.filter((a) => a.isActive && a.showOnDisplay);
  const currentAnnouncement = activeAnnouncements[announcementIndex] || null;

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-screen overflow-hidden bg-background z-10"
    >
      {/* Dot Grid Background */}
      <div className="absolute inset-0 dot-grid opacity-35" />

      <div className="relative h-full flex flex-col section-padding py-6">
        {/* Header */}
        <div ref={headerRef} className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight">
              CSFD Live Queue
            </h1>
            <p className="text-sm md:text-base text-muted-foreground mt-1">
              University of Makati — Center for Student Formation & Discipline
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl md:text-3xl font-bold mono">
              {formatTime(currentTime)}
            </div>
            <div className="flex items-center justify-end gap-2 mt-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMuted(!isMuted)}
                className="h-8 w-8"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Main Cards */}
        <div ref={cardsRef} className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 min-h-0">
          {/* Now Serving Card */}
          <div className="queue-card card-umak-lg p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-muted-foreground uppercase tracking-wider">
                Now Serving
              </h2>
              <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-center">
              {nowServing ? (
                <>
                  <div className="queue-number text-primary mb-4">
                    {nowServing.queueNumber}
                  </div>
                  <div className="flex items-center gap-2 mb-2">
                    {nowServing.specialAssistance !== 'none' && (
                      <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center">
                        <Accessibility className="w-4 h-4 text-white" />
                      </div>
                    )}
                    <span className="text-lg font-medium">{nowServing.clientName}</span>
                  </div>
                  <div className="px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium">
                    Counter {nowServing.counterNumber}
                  </div>
                </>
              ) : (
                <div className="text-center text-muted-foreground">
                  <div className="text-6xl mb-4">—</div>
                  <p>No active transaction</p>
                </div>
              )}
            </div>
          </div>

          {/* Next in Line Card */}
          <div className="queue-card card-umak-lg p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-muted-foreground uppercase tracking-wider">
                Next in Line
              </h2>
              <div className="w-3 h-3 rounded-full bg-blue-500" />
            </div>
            
            <div className="flex-1 flex flex-col justify-center gap-3">
              {nextInLine.length > 0 ? (
                nextInLine.map((queue, index) => (
                  <div
                    key={queue.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-secondary/50"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-bold text-primary">
                        {queue.queueNumber}
                      </span>
                      {queue.specialAssistance !== 'none' && (
                        <Accessibility className="w-4 h-4 text-amber-500" />
                      )}
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {index === 0 ? 'Next' : `+${index * 10} min`}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <p>No waiting clients</p>
                </div>
              )}
            </div>
          </div>

          {/* Announcements Card */}
          <div className="queue-card card-umak-lg p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-muted-foreground uppercase tracking-wider">
                Announcements
              </h2>
              <div className="w-3 h-3 rounded-full bg-amber-500" />
            </div>
            
            <div className="flex-1 flex flex-col justify-center">
              {currentAnnouncement ? (
                <div className="animate-fade-in">
                  <h3 className="text-xl font-bold mb-3">
                    {currentAnnouncement.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {currentAnnouncement.message}
                  </p>
                  <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                    <span>Posted by {currentAnnouncement.createdByName}</span>
                    <span>•</span>
                    <span>{new Date(currentAnnouncement.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ) : (
                <div className="text-center text-muted-foreground">
                  <p>No active announcements</p>
                </div>
              )}
            </div>
            
            {/* Announcement indicators */}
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

        {/* Footer Info */}
        <div className="mt-4 text-center text-sm text-muted-foreground">
          Need help? Approach the front desk or call our hotline.
        </div>
      </div>
    </section>
  );
}
