import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CheckCircle2, Database, LineChart, MessageSquare, Brain } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export const FooterSection = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        contentRef.current,
        { opacity: 0 },
        {
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 90%',
            end: 'top 70%',
            scrub: 0.5,
          },
        }
      );
    }, sectionRef);
    
    return () => ctx.revert();
  }, []);
  
  const features = [
    { icon: Database, label: 'Simulated ingestion' },
    { icon: LineChart, label: 'Live analytics' },
    { icon: MessageSquare, label: 'RAG retrieval' },
    { icon: Brain, label: 'Predictive recommendations' },
  ];
  
  return (
    <footer
      ref={sectionRef}
      className="relative px-4 sm:px-6 lg:px-8 py-12 md:py-16"
    >
      <div className="max-w-4xl mx-auto">
        <div
          ref={contentRef}
          className="text-center"
        >
          {/* Tagline */}
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-white mb-6">
            See the stream.{' '}
            <span className="text-gradient-cyan">Act before it becomes a wave.</span>
          </h2>
          
          {/* Feature list */}
          <div className="flex flex-wrap justify-center gap-4 md:gap-6 mb-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="flex items-center gap-2 text-gray-400"
              >
                <feature.icon className="w-4 h-4 text-cyan-400" />
                <span className="text-sm">{feature.label}</span>
              </div>
            ))}
          </div>
          
          {/* System status */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-signal-green/10 border border-signal-green/20">
            <CheckCircle2 className="w-4 h-4 text-signal-green" />
            <span className="text-sm text-signal-green font-medium">
              All systems operational
            </span>
          </div>
          
          {/* Divider */}
          <div className="my-8 border-t border-cyan-500/10" />
          
          {/* Copyright */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-cyan-400" />
              <span className="font-display font-medium text-white">IntelliStream</span>
            </div>
            <p>
              Real-Time Decision Intelligence Platform
            </p>
            <p className="font-mono text-xs">
              v1.0.0 • Build 2024
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};
