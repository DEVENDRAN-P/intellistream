import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Lightbulb, Play, Info, Check, Clock, TrendingUp, Shield, Truck, Cpu, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Recommendation } from '@/types';

gsap.registerPlugin(ScrollTrigger);

interface RecommendationsSectionProps {
  recommendations: Recommendation[];
  onApply: (id: string) => void;
  onSnooze: (id: string) => void;
}

const categoryIcons: Record<string, React.ElementType> = {
  FINANCE: TrendingUp,
  LOGISTICS: Truck,
  IOT: Cpu,
  SYSTEM: Settings,
  OPTIMIZATION: Shield,
};

const categoryColors: Record<string, string> = {
  FINANCE: 'text-cyan-400 bg-cyan-500/10',
  LOGISTICS: 'text-signal-green bg-signal-green/10',
  IOT: 'text-signal-orange bg-signal-orange/10',
  SYSTEM: 'text-purple-400 bg-purple-500/10',
  OPTIMIZATION: 'text-gray-400 bg-gray-500/10',
};

const impactColors = {
  high: 'text-purple-400',
  medium: 'text-signal-orange',
  low: 'text-cyan-400',
};

export const RecommendationsSection = ({ 
  recommendations, 
  onApply, 
  onSnooze 
}: RecommendationsSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = cardsRef.current?.children;
      if (cards) {
        gsap.fromTo(
          cards,
          { y: 50, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 80%',
              end: 'top 55%',
              scrub: 0.5,
            },
          }
        );
      }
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
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Lightbulb className="w-6 h-6 text-cyan-400" />
            <h2 className="font-display text-2xl md:text-3xl font-semibold text-white">
              Recommended Actions
            </h2>
          </div>
          <p className="text-gray-400 text-sm max-w-lg mx-auto">
            AI-powered recommendations based on current data patterns and historical trends
          </p>
        </div>
        
        {/* Recommendation cards */}
        <div
          ref={cardsRef}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {recommendations.map((rec) => {
            const Icon = categoryIcons[rec.category] || Lightbulb;
            
            return (
              <div
                key={rec.id}
                className="glass-card rounded-2xl p-5 hover:border-cyan-400/40 hover:-translate-y-1 transition-all duration-300 glow-cyan"
              >
                {/* Category badge */}
                <div className="flex items-center justify-between mb-4">
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${categoryColors[rec.category]}`}>
                    <Icon className="w-4 h-4" />
                    <span className="text-xs font-medium uppercase">{rec.category}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <TrendingUp className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-mono font-semibold text-cyan-400">
                      {rec.confidence}%
                    </span>
                  </div>
                </div>
                
                {/* Title */}
                <h3 className="font-display text-lg font-medium text-white mb-3">
                  {rec.title}
                </h3>
                
                {/* Description */}
                <p className="text-sm text-gray-400 mb-4 leading-relaxed">
                  {rec.description}
                </p>
                
                {/* Impact */}
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-xs text-gray-500">Impact:</span>
                  <span className={`text-xs font-medium uppercase ${impactColors[rec.impact]}`}>
                    {rec.impact}
                  </span>
                </div>
                
                {/* Actions */}
                <div className="flex items-center gap-3">
                  {rec.actions.map((action, index) => (
                    <Button
                      key={index}
                      variant={action.type === 'primary' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => {
                        if (action.type === 'primary') {
                          onApply(rec.id);
                        } else if (action.label === 'Snooze') {
                          onSnooze(rec.id);
                        }
                      }}
                      className={`
                        flex-1 ${
                          action.type === 'primary'
                            ? 'bg-cyan-500 hover:bg-cyan-400 text-navy-500'
                            : 'border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10'
                        }
                      `}
                    >
                      {action.type === 'primary' && <Play className="w-3 h-3 mr-1.5" />}
                      {action.label === 'Details' && <Info className="w-3 h-3 mr-1.5" />}
                      {action.label === 'Snooze' && <Clock className="w-3 h-3 mr-1.5" />}
                      {action.label === 'Simulate' && <TrendingUp className="w-3 h-3 mr-1.5" />}
                      {action.label}
                    </Button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        
        {/* Empty state */}
        {recommendations.length === 0 && (
          <div className="glass-card rounded-2xl p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-cyan-500/10 flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-cyan-400" />
            </div>
            <h3 className="font-display text-lg font-medium text-white mb-2">
              All Caught Up
            </h3>
            <p className="text-gray-400 text-sm max-w-md mx-auto">
              No pending recommendations at the moment. The system is running optimally.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
