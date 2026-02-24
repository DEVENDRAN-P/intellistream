import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AlertTriangle, AlertCircle, Info, X, CheckCircle2, Lightbulb, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Alert } from '@/types';

gsap.registerPlugin(ScrollTrigger);

interface AlertsSectionProps {
  alerts: Alert[];
  onResolve: (id: string) => void;
  onResolveAll: () => void;
}

const severityConfig = {
  high: {
    icon: AlertTriangle,
    borderColor: 'border-purple-500/40',
    bgColor: 'bg-purple-500/5',
    textColor: 'text-purple-400',
    glowClass: 'shadow-glow-purple',
  },
  medium: {
    icon: AlertCircle,
    borderColor: 'border-signal-orange/40',
    bgColor: 'bg-signal-orange/5',
    textColor: 'text-signal-orange',
    glowClass: '',
  },
  low: {
    icon: Info,
    borderColor: 'border-cyan-500/30',
    bgColor: 'bg-cyan-500/5',
    textColor: 'text-cyan-400',
    glowClass: '',
  },
};

const categoryColors: Record<string, string> = {
  Finance: 'bg-cyan-500/10 text-cyan-400',
  Logistics: 'bg-signal-green/10 text-signal-green',
  IoT: 'bg-signal-orange/10 text-signal-orange',
  System: 'bg-purple-500/10 text-purple-400',
};

export const AlertsSection = ({ alerts, onResolve, onResolveAll }: AlertsSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [expandedAlert, setExpandedAlert] = useState<string | null>(null);
  
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cardRef.current,
        { x: 60, opacity: 0 },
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
  
  return (
    <section
      ref={sectionRef}
      className="relative px-4 sm:px-6 lg:px-8 py-8 md:py-12"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-white mb-2">
              Live Alerts
            </h2>
            <p className="text-gray-400 text-sm">
              Anomalies requiring attention
            </p>
          </div>
          {alerts.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={onResolveAll}
              className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10 hover:text-cyan-300"
            >
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Resolve all
            </Button>
          )}
        </div>
        
        {/* Alerts card */}
        <div
          ref={cardRef}
          className="glass-card rounded-2xl overflow-hidden glow-cyan"
        >
          {alerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4">
              <div className="w-16 h-16 rounded-full bg-signal-green/10 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-8 h-8 text-signal-green" />
              </div>
              <h3 className="font-display text-lg font-medium text-white mb-2">
                All Clear
              </h3>
              <p className="text-gray-400 text-sm text-center max-w-sm">
                No active alerts at the moment. All systems are operating within normal parameters.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-cyan-500/10">
              {alerts.map((alert, index) => {
                const config = severityConfig[alert.severity];
                const Icon = config.icon;
                
                return (
                  <div
                    key={alert.id}
                    className={`
                      flex items-start gap-4 p-4 hover:bg-white/5 transition-all duration-200
                      ${config.bgColor}
                    `}
                    style={{
                      animationDelay: `${index * 0.05}s`,
                    }}
                  >
                    {/* Severity icon */}
                    <div className={`
                      flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center
                      ${config.bgColor} ${config.textColor}
                    `}>
                      <Icon className="w-5 h-5" />
                    </div>
                    
                    {/* Alert content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-white truncate">
                          {alert.title}
                        </h4>
                        <span className={`
                          text-xs px-2 py-0.5 rounded-full font-medium uppercase
                          ${categoryColors[alert.category] || 'bg-gray-500/10 text-gray-400'}
                        `}>
                          {alert.category}
                        </span>
                      </div>
                      <p className="text-sm text-gray-400 mb-2">
                        {alert.description}
                      </p>
                      
                      {/* Explainable AI Section */}
                      {alert.explanation && (
                        <div className="mt-3">
                          <button
                            onClick={() => setExpandedAlert(expandedAlert === alert.id ? null : alert.id)}
                            className="flex items-center gap-2 text-sm text-purple-400 hover:text-purple-300 transition-colors"
                          >
                            <Lightbulb className="w-4 h-4" />
                            <span className="font-medium">Why was this detected?</span>
                            {expandedAlert === alert.id ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                          
                          {expandedAlert === alert.id && (
                            <div className="mt-2 p-3 rounded-lg bg-purple-500/10 border border-purple-500/20">
                              <p className="text-sm text-gray-300 leading-relaxed">
                                {alert.explanation}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                      
                      <div className="flex items-center gap-3 mt-2">
                        <span className="text-xs font-mono text-gray-500">
                          {alert.timestamp.toTimeString().split(' ')[0]}
                        </span>
                        <span className={`
                          text-xs px-2 py-0.5 rounded-full font-medium uppercase
                          ${alert.severity === 'high' && 'bg-purple-500/10 text-purple-400'}
                          ${alert.severity === 'medium' && 'bg-signal-orange/10 text-signal-orange'}
                          ${alert.severity === 'low' && 'bg-cyan-500/10 text-cyan-400'}
                        `}>
                          {alert.severity}
                        </span>
                      </div>
                    </div>
                    
                    {/* Resolve button */}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onResolve(alert.id)}
                      className="flex-shrink-0 text-gray-500 hover:text-signal-green hover:bg-signal-green/10"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
