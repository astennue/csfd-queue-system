import { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useQueue } from '@/context/QueueContext';
import { ServiceTypeLabels, SpecialAssistanceLabels, type ServiceType, type SpecialAssistance } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { CheckCircle, Loader2, Info } from 'lucide-react';
import { toast } from 'sonner';

export default function QueueFormSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  
  const { createQueueEntry } = useQueue();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<{
    queueNumber: string;
    transactionCode: string;
    estimatedTime: number;
  } | null>(null);
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    serviceType: '' as ServiceType | '',
    specialAssistance: 'none' as SpecialAssistance,
    specialAssistanceDetails: '',
  });

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.registerPlugin(ScrollTrigger);

      // Form card animation
      gsap.fromTo(
        formRef.current,
        { x: '-8vw', opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
            end: 'top 40%',
            scrub: 1,
          },
        }
      );

      // Info card animation
      gsap.fromTo(
        infoRef.current,
        { x: '8vw', opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
            end: 'top 40%',
            scrub: 1,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.serviceType) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    const entry = createQueueEntry({
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      serviceType: formData.serviceType as ServiceType,
      specialAssistance: formData.specialAssistance,
      specialAssistanceDetails: formData.specialAssistanceDetails,
    });
    
    setSubmittedTicket({
      queueNumber: entry.queueNumber,
      transactionCode: entry.transactionCode,
      estimatedTime: entry.estimatedTime || 15,
    });
    
    setIsSubmitting(false);
    setIsSubmitted(true);
    toast.success('Queue number generated successfully!');
    
    // Store in session for ticket view
    sessionStorage.setItem('lastQueueEntry', JSON.stringify({
      queueNumber: entry.queueNumber,
      transactionCode: entry.transactionCode,
      clientName: entry.clientName,
      serviceType: entry.serviceType,
      estimatedTime: entry.estimatedTime,
      createdAt: entry.createdAt,
    }));
  };

  const handleReset = () => {
    setIsSubmitted(false);
    setSubmittedTicket(null);
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      serviceType: '',
      specialAssistance: 'none',
      specialAssistanceDetails: '',
    });
  };

  if (isSubmitted && submittedTicket) {
    return (
      <section
        id="queue-form"
        ref={sectionRef}
        className="relative w-full py-20 md:py-28 bg-[#0B1C3E] z-40"
      >
        <div className="relative section-padding">
          <div className="max-w-2xl mx-auto text-center">
            <div className="card-umak-lg p-8 md:p-12">
              <div className="w-20 h-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-green-500" />
              </div>
              
              <h2 className="text-2xl md:text-3xl font-bold mb-2">
                You're in the Queue!
              </h2>
              <p className="text-muted-foreground mb-8">
                Your ticket has been sent to your email.
              </p>
              
              <div className="bg-secondary/50 rounded-2xl p-6 mb-8">
                <div className="text-sm text-muted-foreground mb-2">Your Queue Number</div>
                <div className="queue-number text-primary text-5xl md:text-6xl">
                  {submittedTicket.queueNumber}
                </div>
                <div className="mt-4 text-sm text-muted-foreground">
                  Transaction Code: <span className="mono font-medium">{submittedTicket.transactionCode}</span>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button onClick={handleReset} variant="outline" className="min-w-[160px]">
                  New Request
                </Button>
                <Button 
                  onClick={() => {
                    const ticketSection = document.getElementById('ticket-confirmation');
                    ticketSection?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="min-w-[160px]"
                >
                  View Full Ticket
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="queue-form"
      ref={sectionRef}
      className="relative w-full py-20 md:py-28 bg-[#0B1C3E] z-40"
    >
      <div className="relative section-padding">
        {/* Section Title */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mb-4">
            Request a Queue Number
          </h2>
          <p className="text-lg text-white/60 max-w-2xl mx-auto">
            Fill out the form below to get your queue number.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Form Card */}
          <div ref={formRef} className="card-umak-lg p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    placeholder="Enter first name"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    placeholder="Enter last name"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="form-input"
                />
              </div>

              {/* Service Type */}
              <div className="space-y-2">
                <Label htmlFor="serviceType">Type of Service *</Label>
                <Select
                  value={formData.serviceType}
                  onValueChange={(value) => setFormData({ ...formData, serviceType: value as ServiceType })}
                >
                  <SelectTrigger className="form-input">
                    <SelectValue placeholder="Select a service" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(ServiceTypeLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Special Assistance */}
              <div className="space-y-2">
                <Label htmlFor="specialAssistance">Special Assistance</Label>
                <Select
                  value={formData.specialAssistance}
                  onValueChange={(value) => setFormData({ ...formData, specialAssistance: value as SpecialAssistance })}
                >
                  <SelectTrigger className="form-input">
                    <SelectValue placeholder="Select if applicable" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(SpecialAssistanceLabels).map(([key, label]) => (
                      <SelectItem key={key} value={key}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Special Assistance Details */}
              {formData.specialAssistance !== 'none' && (
                <div className="space-y-2 animate-slide-up">
                  <Label htmlFor="specialDetails">Please specify your needs</Label>
                  <Textarea
                    id="specialDetails"
                    placeholder="Describe any special assistance you may need..."
                    value={formData.specialAssistanceDetails}
                    onChange={(e) => setFormData({ ...formData, specialAssistanceDetails: e.target.value })}
                    className="form-input min-h-[80px]"
                  />
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full btn-primary py-4 text-lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Get Queue Number'
                )}
              </Button>
            </form>
          </div>

          {/* Info Card */}
          <div ref={infoRef} className="card-umak-lg p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Info className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-xl font-bold">What happens next?</h3>
            </div>

            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-sm font-bold text-primary">
                  1
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Confirmation Email</h4>
                  <p className="text-sm text-muted-foreground">
                    You'll receive a confirmation email with your queue code and transaction details.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-sm font-bold text-primary">
                  2
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Wait for Your Turn</h4>
                  <p className="text-sm text-muted-foreground">
                    Monitor the live display or check your email for updates on your queue status.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 text-sm font-bold text-primary">
                  3
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Proceed to Counter</h4>
                  <p className="text-sm text-muted-foreground">
                    When your number is called, proceed to the assigned counter.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 p-4 rounded-xl bg-secondary/50">
              <h4 className="font-semibold mb-2">Transaction Code Format</h4>
              <p className="text-sm text-muted-foreground mb-2">
                Your unique transaction code will follow this format:
              </p>
              <code className="block p-3 rounded-lg bg-background mono text-sm">
                CSFD&lt;MMDDYYYY&gt;-&lt;######&gt;
              </code>
              <p className="text-xs text-muted-foreground mt-2">
                Example: CSFD03082026-123456
              </p>
            </div>

            <div className="mt-6 p-4 rounded-xl bg-primary/5 border border-primary/20">
              <p className="text-sm">
                <span className="font-semibold">Average wait time:</span>{' '}
                <span className="text-muted-foreground">10–20 minutes during peak hours</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
