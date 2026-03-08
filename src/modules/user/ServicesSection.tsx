import { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ServiceTypeLabels, type ServiceType } from '@/types';
import { 
  FileCheck, 
  MessageSquareWarning, 
  Building2, 
  Shirt, 
  Baby, 
  UserCircle 
} from 'lucide-react';

const services: { type: ServiceType; icon: React.ElementType; description: string }[] = [
  {
    type: 'good_moral',
    icon: FileCheck,
    description: 'Request a certificate of good moral character for employment or academic purposes.',
  },
  {
    type: 'complaint',
    icon: MessageSquareWarning,
    description: 'File a complaint or report an incident for investigation and resolution.',
  },
  {
    type: 'community_admin',
    icon: Building2,
    description: 'Community service-related transactions and administrative concerns.',
  },
  {
    type: 'uniform_exemption',
    icon: Shirt,
    description: 'Apply for uniform exemption clearance for valid medical or religious reasons.',
  },
  {
    type: 'child_admission',
    icon: Baby,
    description: 'Process clearance for admitting children to university premises.',
  },
  {
    type: 'cross_dressing',
    icon: UserCircle,
    description: 'Request clearance for cross-dressing or gender expression accommodation.',
  },
];

interface ServicesSectionProps {
  onSelectService?: (service: ServiceType) => void;
}

export default function ServicesSection({ onSelectService }: ServicesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.registerPlugin(ScrollTrigger);

      // Heading animation
      gsap.fromTo(
        headingRef.current,
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: headingRef.current,
            start: 'top 80%',
            end: 'top 55%',
            scrub: 1,
          },
        }
      );

      // Cards animation
      const cards = gridRef.current?.querySelectorAll('.service-card');
      if (cards) {
        gsap.fromTo(
          cards,
          { y: 70, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.08,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: gridRef.current,
              start: 'top 75%',
              end: 'top 30%',
              scrub: 1,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleServiceClick = (serviceType: ServiceType) => {
    if (onSelectService) {
      onSelectService(serviceType);
    }
    // Scroll to form section
    const formSection = document.getElementById('queue-form');
    if (formSection) {
      formSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full py-20 md:py-28 bg-background z-30"
    >
      {/* Dot Grid Background */}
      <div className="absolute inset-0 dot-grid opacity-20" />

      <div className="relative section-padding">
        {/* Heading */}
        <div ref={headingRef} className="mb-12 md:mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold mb-4">
            Services
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Choose the right transaction for your visit.
          </p>
        </div>

        {/* Services Grid */}
        <div
          ref={gridRef}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {services.map((service) => (
            <div
              key={service.type}
              className="service-card card-umak p-6 group cursor-pointer hover:-translate-y-1.5 transition-all duration-300"
              onClick={() => handleServiceClick(service.type)}
            >
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                  <service.icon className="w-6 h-6 text-primary" />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold mb-2 group-hover:text-primary transition-colors">
                    {ServiceTypeLabels[service.type]}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                    {service.description}
                  </p>
                  <span className="text-sm font-medium text-primary inline-flex items-center gap-1">
                    Request
                    <svg
                      className="w-4 h-4 transform group-hover:translate-x-1 transition-transform"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
