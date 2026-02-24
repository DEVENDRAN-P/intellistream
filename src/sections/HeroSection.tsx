import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Activity, Database, AlertTriangle } from 'lucide-react';
import type { AnalyticsMetrics } from '@/types';

interface HeroSectionProps {
  metrics: AnalyticsMetrics;
}

const AnimatedNumber = ({ value, suffix = '' }: { value: number; suffix?: string }) => {
  const [displayValue, setDisplayValue] = useState(0);
  const prevValue = useRef(value);
  
  useEffect(() => {
    const start = prevValue.current;
    const end = value;
    const duration = 500;
    const startTime = Date.now();
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = start + (end - start) * easeProgress;
      
      setDisplayValue(current);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    
    requestAnimationFrame(animate);
    prevValue.current = value;
  }, [value]);
  
  return (
    <span className="font-mono text-2xl md:text-3xl font-semibold text-cyan-400">
      {displayValue.toFixed(1)}{suffix}
    </span>
  );
};

export const HeroSection = ({ metrics }: HeroSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const ctx = gsap.context(() => {
      // Title animation
      gsap.fromTo(
        titleRef.current,
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', delay: 0.2 }
      );
      
      // Subtitle animation
      gsap.fromTo(
        subtitleRef.current,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', delay: 0.5 }
      );
      
      // Cards stagger animation
      const cards = cardsRef.current?.children;
      if (cards) {
        gsap.fromTo(
          cards,
          { scale: 0.98, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.5,
            stagger: 0.08,
            ease: 'power3.out',
            delay: 0.7,
          }
        );
      }
      
      // Orb pulse animation
      gsap.to(orbRef.current, {
        scale: 1.08,
        duration: 2.6,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });
    }, sectionRef);
    
    return () => ctx.revert();
  }, []);
  
  const metricTiles = [
    {
      label: 'Ingestion Rate',
      value: metrics.ingestionRate,
      suffix: 'k evt/s',
      icon: Activity,
      trend: metrics.ingestionRate > 10 ? 'up' : 'stable' as const,
    },
    {
      label: 'Active Sources',
      value: metrics.activeSources,
      suffix: '',
      icon: Database,
      trend: 'stable' as const,
    },
    {
      label: 'Anomalies (5m)',
      value: metrics.anomaliesCount,
      suffix: '',
      icon: AlertTriangle,
      trend: metrics.anomaliesCount > 0 ? 'up' : 'stable' as const,
      alert: metrics.anomaliesCount > 0,
    },
  ];
  
  return (
    <section
      ref={sectionRef}
      className="relative min-h-[40vh] flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-12 md:py-16"
    >
      {/* Background gradient orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px] animate-float" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-[100px] animate-float" style={{ animationDelay: '-3s' }} />
      </div>
      
      {/* Content */}
      <div className="relative z-10 text-center max-w-4xl mx-auto">
        {/* Title with pulse orb */}
        <div className="flex items-center justify-center gap-4 mb-4">
          <div
            ref={orbRef}
            className="w-4 h-4 rounded-full bg-cyan-400 shadow-glow-cyan"
          />
          <h1
            ref={titleRef}
            className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-white tracking-tight"
          >
            Intelli<span className="text-gradient-cyan">Stream</span>
          </h1>
        </div>
        
        <p
          ref={subtitleRef}
          className="text-lg md:text-xl text-gray-400 mb-10 max-w-2xl mx-auto"
        >
          Real-time decision intelligence for logistics & finance.
        </p>
        
        {/* Metric tiles */}
        <div
          ref={cardsRef}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 max-w-3xl mx-auto"
        >
          {metricTiles.map((tile, index) => (
            <div
              key={index}
              className="glass-card rounded-2xl p-5 md:p-6 glow-cyan hover:border-cyan-400/40 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-400 font-medium">{tile.label}</span>
                <tile.icon className={`w-5 h-5 ${tile.alert ? 'text-purple-400' : 'text-cyan-400'}`} />
              </div>
              <div className="flex items-baseline gap-1">
                <AnimatedNumber value={tile.value} />
                <span className="text-sm text-gray-500 font-mono">{tile.suffix}</span>
              </div>
              {tile.trend && (
                <div className="mt-2 flex items-center gap-1">
                  <span
                    className={`text-xs ${
                      tile.trend === 'up'
                        ? tile.alert
                          ? 'text-purple-400'
                          : 'text-signal-green'
                        : 'text-gray-500'
                    }`}
                  >
                    {tile.trend === 'up' ? '↑' : tile.trend === 'down' ? '↓' : '→'}
                  </span>
                  <span className="text-xs text-gray-500">
                    {tile.trend === 'up' ? 'Active' : tile.trend === 'down' ? 'Decreasing' : 'Stable'}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
