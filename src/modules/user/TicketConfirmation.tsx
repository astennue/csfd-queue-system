import { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Button } from '@/components/ui/button';
import { Printer, ExternalLink, Mail, Clock, User, FileText } from 'lucide-react';
import { ServiceTypeLabels } from '@/types';
import { toast } from 'sonner';

interface QueueTicket {
  queueNumber: string;
  transactionCode: string;
  clientName: string;
  serviceType: string;
  estimatedTime: number;
  createdAt: string;
}

export default function TicketConfirmation() {
  const sectionRef = useRef<HTMLElement>(null);
  const ticketRef = useRef<HTMLDivElement>(null);
  const [ticket, setTicket] = useState<QueueTicket | null>(null);

  useEffect(() => {
    // Load ticket from session storage
    const saved = sessionStorage.getItem('lastQueueEntry');
    if (saved) {
      setTicket(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    if (!ticket) return;
    
    const ctx = gsap.context(() => {
      gsap.registerPlugin(ScrollTrigger);

      gsap.fromTo(
        ticketRef.current,
        { y: 90, scale: 0.98, opacity: 0 },
        {
          y: 0,
          scale: 1,
          opacity: 1,
          duration: 0.8,
          ease: 'back.out(1.4)',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 75%',
            end: 'top 40%',
            scrub: 1,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [ticket]);

  const handlePrint = () => {
    window.print();
    toast.success('Printing ticket...');
  };

  const handleOpenMonitoring = () => {
    // Open monitoring in new window
    window.open('?view=monitoring', '_blank');
  };

  if (!ticket) {
    return (
      <section
        id="ticket-confirmation"
        ref={sectionRef}
        className="relative w-full py-20 md:py-28 bg-background z-50"
      >
        <div className="relative section-padding">
          <div className="max-w-xl mx-auto text-center">
            <div className="card-umak-lg p-8">
              <Mail className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">No Active Ticket</h3>
              <p className="text-muted-foreground">
                Submit the queue form to see your ticket details here.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="ticket-confirmation"
      ref={sectionRef}
      className="relative w-full py-20 md:py-28 bg-background z-50"
    >
      {/* Dot Grid Background */}
      <div className="absolute inset-0 dot-grid opacity-20" />

      <div className="relative section-padding">
        <div className="max-w-2xl mx-auto">
          {/* Ticket Card */}
          <div ref={ticketRef} className="card-umak-lg p-8 md:p-12">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-2xl md:text-3xl font-bold mb-2">
                Your Queue Number
              </h2>
              <p className="text-muted-foreground">
                Keep this ticket for your reference
              </p>
            </div>

            {/* Queue Number */}
            <div className="bg-secondary/50 rounded-2xl p-8 mb-8 text-center">
              <div className="queue-number text-primary text-6xl md:text-7xl mb-4">
                {ticket.queueNumber}
              </div>
              <div className="text-sm text-muted-foreground">
                Transaction Code: <span className="mono font-medium">{ticket.transactionCode}</span>
              </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              <div className="p-4 rounded-xl bg-secondary/30 text-center">
                <User className="w-5 h-5 text-muted-foreground mx-auto mb-2" />
                <div className="text-sm text-muted-foreground mb-1">Name</div>
                <div className="font-medium">{ticket.clientName}</div>
              </div>
              <div className="p-4 rounded-xl bg-secondary/30 text-center">
                <FileText className="w-5 h-5 text-muted-foreground mx-auto mb-2" />
                <div className="text-sm text-muted-foreground mb-1">Service</div>
                <div className="font-medium text-sm">
                  {ServiceTypeLabels[ticket.serviceType as keyof typeof ServiceTypeLabels] || ticket.serviceType}
                </div>
              </div>
              <div className="p-4 rounded-xl bg-secondary/30 text-center">
                <Clock className="w-5 h-5 text-muted-foreground mx-auto mb-2" />
                <div className="text-sm text-muted-foreground mb-1">Est. Wait</div>
                <div className="font-medium">{ticket.estimatedTime} min</div>
              </div>
            </div>

            {/* QR Code Placeholder */}
            <div className="flex justify-center mb-8">
              <div className="p-4 rounded-xl bg-white border-2 border-dashed border-border">
                <div className="w-32 h-32 bg-secondary rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-2xl font-bold mono text-primary">
                      {ticket.queueNumber}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Scan to check status
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                onClick={handleOpenMonitoring}
                className="flex-1 btn-primary gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                Open Monitoring Page
              </Button>
              <Button
                onClick={handlePrint}
                variant="outline"
                className="flex-1 gap-2"
              >
                <Printer className="w-4 h-4" />
                Print Ticket
              </Button>
            </div>

            {/* Footer Note */}
            <div className="mt-6 text-center text-sm text-muted-foreground">
              <p>A copy of this ticket has been sent to your email.</p>
              <p className="mt-1">
                Please arrive at the counter 5 minutes before your estimated time.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
