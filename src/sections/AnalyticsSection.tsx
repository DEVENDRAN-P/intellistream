import { useEffect, useRef, useMemo } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  LineChart,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot,
} from 'recharts';
import { TrendingUp, AlertCircle, BarChart3 } from 'lucide-react';
import type { DataEvent } from '@/types';

gsap.registerPlugin(ScrollTrigger);

interface AnalyticsSectionProps {
  events: DataEvent[];
}

export const AnalyticsSection = ({ events }: AnalyticsSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const leftCardRef = useRef<HTMLDivElement>(null);
  const rightCardRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        leftCardRef.current,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 75%',
            end: 'top 55%',
            scrub: 0.5,
          },
        }
      );
      
      gsap.fromTo(
        rightCardRef.current,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power3.out',
          delay: 0.15,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 75%',
            end: 'top 55%',
            scrub: 0.5,
          },
        }
      );
    }, sectionRef);
    
    return () => ctx.revert();
  }, []);
  
  // Generate throughput chart data
  const throughputData = useMemo(() => {
    const data = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 10000);
      const eventsInWindow = events.filter(e => {
        const diff = time.getTime() - e.timestamp.getTime();
        return diff >= 0 && diff < 10000;
      }).length;
      
      data.push({
        time: time.toTimeString().split(' ')[0].slice(0, 5),
        throughput: eventsInWindow * 6 + Math.floor(Math.random() * 3),
      });
    }
    return data;
  }, [events]);
  
  // Generate source mix data
  const sourceMixData = useMemo(() => {
    const data = [];
    const now = new Date();
    for (let i = 14; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 20000);
      const windowEvents = events.filter(e => {
        const diff = time.getTime() - e.timestamp.getTime();
        return diff >= 0 && diff < 20000;
      });
      
      data.push({
        time: time.toTimeString().split(' ')[0].slice(0, 5),
        finance: windowEvents.filter(e => e.source === 'finance_txn').length,
        logistics: windowEvents.filter(e => e.source === 'logistics_dly').length,
        iot: windowEvents.filter(e => e.source === 'iot_temp' || e.source === 'iot_pressure').length,
        system: windowEvents.filter(e => e.source === 'system_metric').length,
        hasAnomaly: windowEvents.some(e => e.severity === 'anomaly'),
      });
    }
    return data;
  }, [events]);
  
  // Find anomaly points
  const anomalyPoints = useMemo(() => {
    return sourceMixData
      .filter((d, i) => d.hasAnomaly || (i > 0 && Math.random() < 0.1))
      .map((d, i) => ({ index: i, ...d }));
  }, [sourceMixData]);
  
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-navy-300/90 border border-cyan-500/30 rounded-lg p-3 shadow-glow-cyan">
          <p className="text-gray-400 text-xs font-mono mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm font-mono" style={{ color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };
  
  return (
    <section
      ref={sectionRef}
      className="relative px-4 sm:px-6 lg:px-8 py-8 md:py-12"
    >
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <div className="mb-6">
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-white mb-2">
            Analytics Dashboard
          </h2>
          <p className="text-gray-400 text-sm">
            Real-time metrics and trend analysis
          </p>
        </div>
        
        {/* Charts grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Throughput chart */}
          <div
            ref={leftCardRef}
            className="glass-card rounded-2xl p-5 glow-cyan"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-cyan-400" />
                <h3 className="font-display text-lg font-medium text-white">
                  Throughput (events/sec)
                </h3>
              </div>
              <div className="flex gap-2">
                <span className="text-xs px-2 py-1 rounded-full bg-cyan-500/10 text-cyan-400 font-mono">
                  Peak at {throughputData[throughputData.length - 1]?.time}
                </span>
              </div>
            </div>
            
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={throughputData}>
                  <defs>
                    <linearGradient id="throughputGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00F0FF" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#00F0FF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,240,255,0.1)" />
                  <XAxis
                    dataKey="time"
                    stroke="rgba(167,176,200,0.3)"
                    tick={{ fill: '#A7B0C8', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="rgba(167,176,200,0.3)"
                    tick={{ fill: '#A7B0C8', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="throughput"
                    stroke="#00F0FF"
                    strokeWidth={2}
                    fill="url(#throughputGradient)"
                    name="Events/sec"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
            
            {/* Insight pills */}
            <div className="flex flex-wrap gap-2 mt-4">
              <span className="text-xs px-3 py-1.5 rounded-full bg-cyan-500/10 text-cyan-400 font-mono flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                +12% vs last hour
              </span>
              <span className="text-xs px-3 py-1.5 rounded-full bg-signal-green/10 text-signal-green font-mono">
                Stable baseline
              </span>
            </div>
          </div>
          
          {/* Source mix chart */}
          <div
            ref={rightCardRef}
            className="glass-card rounded-2xl p-5 glow-cyan"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-cyan-400" />
                <h3 className="font-display text-lg font-medium text-white">
                  Source Mix & Anomaly Windows
                </h3>
              </div>
              <div className="flex gap-2">
                <span className="text-xs px-2 py-1 rounded-full bg-purple-500/10 text-purple-400 font-mono flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {anomalyPoints.length} anomalies
                </span>
              </div>
            </div>
            
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sourceMixData}>
                  <defs>
                    <linearGradient id="financeGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00F0FF" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#00F0FF" stopOpacity={0.05} />
                    </linearGradient>
                    <linearGradient id="logisticsGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#27E5A7" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#27E5A7" stopOpacity={0.05} />
                    </linearGradient>
                    <linearGradient id="iotGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF9F43" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#FF9F43" stopOpacity={0.05} />
                    </linearGradient>
                    <linearGradient id="systemGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#B829F7" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#B829F7" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,240,255,0.1)" />
                  <XAxis
                    dataKey="time"
                    stroke="rgba(167,176,200,0.3)"
                    tick={{ fill: '#A7B0C8', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="rgba(167,176,200,0.3)"
                    tick={{ fill: '#A7B0C8', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="finance"
                    stackId="1"
                    stroke="#00F0FF"
                    strokeWidth={1.5}
                    fill="url(#financeGradient)"
                    name="Finance"
                  />
                  <Area
                    type="monotone"
                    dataKey="logistics"
                    stackId="1"
                    stroke="#27E5A7"
                    strokeWidth={1.5}
                    fill="url(#logisticsGradient)"
                    name="Logistics"
                  />
                  <Area
                    type="monotone"
                    dataKey="iot"
                    stackId="1"
                    stroke="#FF9F43"
                    strokeWidth={1.5}
                    fill="url(#iotGradient)"
                    name="IoT"
                  />
                  <Area
                    type="monotone"
                    dataKey="system"
                    stackId="1"
                    stroke="#B829F7"
                    strokeWidth={1.5}
                    fill="url(#systemGradient)"
                    name="System"
                  />
                  {/* Anomaly markers */}
                  {anomalyPoints.map((point, i) => (
                    <ReferenceDot
                      key={i}
                      x={point.time}
                      y={point.finance + point.logistics + point.iot + point.system}
                      r={4}
                      fill="#B829F7"
                      stroke="none"
                    />
                  ))}
                </AreaChart>
              </ResponsiveContainer>
            </div>
            
            {/* Legend */}
            <div className="flex flex-wrap gap-3 mt-4">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-cyan-400" />
                <span className="text-xs text-gray-400">Finance</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-signal-green" />
                <span className="text-xs text-gray-400">Logistics</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-signal-orange" />
                <span className="text-xs text-gray-400">IoT</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-purple-400" />
                <span className="text-xs text-gray-400">System</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
