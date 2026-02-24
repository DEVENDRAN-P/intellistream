import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Zap, TrendingUp, Thermometer, Gauge, Server } from 'lucide-react';
import type { DataEvent } from '@/types';

gsap.registerPlugin(ScrollTrigger);

interface LiveStreamSectionProps {
  events: DataEvent[];
}

const sourceIcons: Record<string, React.ElementType> = {
  finance_txn: TrendingUp,
  logistics_dly: Zap,
  iot_temp: Thermometer,
  iot_pressure: Gauge,
  system_metric: Server,
};

const sourceLabels: Record<string, string> = {
  finance_txn: 'Finance',
  logistics_dly: 'Logistics',
  iot_temp: 'IoT Temp',
  iot_pressure: 'IoT Pressure',
  system_metric: 'System',
};

const severityColors = {
  normal: 'border-cyan-500/30 text-cyan-400',
  warning: 'border-signal-orange/40 text-signal-orange',
  anomaly: 'border-purple-500/40 text-purple-400',
};

const severityBgColors = {
  normal: 'bg-cyan-500/5',
  warning: 'bg-signal-orange/5',
  anomaly: 'bg-purple-500/5',
};

export const LiveStreamSection = ({ events }: LiveStreamSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { x: -60, opacity: 0 },
        {
          x: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            end: 'top 55%',
            scrub: 0.5,
          },
        }
      );
    }, sectionRef);
    
    return () => ctx.revert();
  }, []);
  
  // Auto-scroll to bottom when new events arrive
  useEffect(() => {
    if (scrollRef.current && !isPaused) {
      scrollRef.current.scrollTop = 0;
    }
  }, [events, isPaused]);
  
  return (
    <section
      ref={sectionRef}
      className="relative px-4 sm:px-6 lg:px-8 py-8 md:py-12"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="mb-6">
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-white mb-2">
            Live Ingestion Stream
          </h2>
          <p className="text-gray-400 text-sm">
            Events as they arrive. Hover to pause.
          </p>
        </div>
        
        {/* Stream card */}
        <div
          ref={cardRef}
          className="glass-card rounded-2xl overflow-hidden glow-cyan"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Card header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-cyan-500/10">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-sm text-gray-400 font-mono">LIVE</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <span className="font-mono">{events.length} events</span>
              {isPaused && (
                <span className="text-signal-orange font-medium">PAUSED</span>
              )}
            </div>
          </div>
          
          {/* Event list */}
          <div
            ref={scrollRef}
            className="h-80 overflow-y-auto scrollbar-thin p-2"
          >
            <div className="space-y-1">
              {events.map((event, index) => {
                const Icon = sourceIcons[event.source];
                const isNew = index < 3;
                
                return (
                  <div
                    key={event.id}
                    className={`
                      flex items-center gap-3 px-3 py-2.5 rounded-lg
                      ${severityBgColors[event.severity]}
                      border-l-2 ${severityColors[event.severity].split(' ')[0]}
                      hover:bg-cyan-500/10 transition-all duration-200
                      ${isNew ? 'animate-slide-in-up' : ''}
                    `}
                    style={{
                      animationDelay: isNew ? `${index * 0.05}s` : '0s',
                    }}
                  >
                    {/* Icon */}
                    <div className={`flex-shrink-0 ${severityColors[event.severity].split(' ')[1]}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    
                    {/* Source */}
                    <div className="flex-shrink-0 w-28">
                      <span className="text-xs font-mono text-gray-400">
                        {sourceLabels[event.source]}
                      </span>
                    </div>
                    
                    {/* Value */}
                    <div className="flex-1 min-w-0">
                      <span className={`text-sm font-mono truncate block ${
                        event.severity === 'anomaly' ? 'text-purple-400' : 'text-white'
                      }`}>
                        {event.value}
                      </span>
                    </div>
                    
                    {/* Timestamp */}
                    <div className="flex-shrink-0">
                      <span className="text-xs font-mono text-gray-500">
                        {event.timestamp.toTimeString().split(' ')[0]}
                      </span>
                    </div>
                    
                    {/* Severity badge */}
                    <div className="flex-shrink-0">
                      <span className={`
                        text-xs px-2 py-0.5 rounded-full font-medium uppercase
                        ${event.severity === 'normal' && 'bg-cyan-500/10 text-cyan-400'}
                        ${event.severity === 'warning' && 'bg-signal-orange/10 text-signal-orange'}
                        ${event.severity === 'anomaly' && 'bg-purple-500/10 text-purple-400'}
                      `}>
                        {event.severity}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
