import { useState, useEffect, useCallback, useRef } from 'react';
import type { DataEvent, DataSource, Alert, AnalyticsMetrics } from '@/types';

// Generate random ID
const generateId = () => Math.random().toString(36).substring(2, 9);

// Data source configurations
const SOURCES: DataSource[] = ['finance_txn', 'logistics_dly', 'iot_temp', 'iot_pressure', 'system_metric'];

// Generate a single data event
const generateEvent = (): DataEvent => {
  const source = SOURCES[Math.floor(Math.random() * SOURCES.length)];
  const timestamp = new Date();
  
  let value: string | number;
  let severity: 'normal' | 'warning' | 'anomaly' = 'normal';
  
  switch (source) {
    case 'finance_txn':
      value = `$${(Math.random() * 5000).toFixed(2)}`;
      // 5% chance of anomaly
      if (Math.random() < 0.05) severity = 'anomaly';
      break;
    case 'logistics_dly':
      const delay = Math.floor(Math.random() * 30);
      value = `Route Delay +${delay}min`;
      if (delay > 15) severity = 'warning';
      if (delay > 25) severity = 'anomaly';
      break;
    case 'iot_temp':
      const temp = 40 + Math.random() * 40;
      value = `${temp.toFixed(1)}°C`;
      if (temp > 65) severity = 'warning';
      if (temp > 72) severity = 'anomaly';
      break;
    case 'iot_pressure':
      const pressure = 80 + Math.random() * 60;
      value = `${pressure.toFixed(1)} PSI`;
      if (pressure > 120) severity = 'warning';
      if (pressure > 130) severity = 'anomaly';
      break;
    case 'system_metric':
      const latency = Math.floor(Math.random() * 500);
      value = `Latency ${latency}ms`;
      if (latency > 300) severity = 'warning';
      if (latency > 450) severity = 'anomaly';
      break;
    default:
      value = 'Unknown';
  }
  
  return {
    id: generateId(),
    source,
    value,
    timestamp,
    severity,
  };
};

// Generate alert from event
const generateAlert = (event: DataEvent): Alert | null => {
  if (event.severity === 'normal') return null;
  
  const severityMap: Record<string, 'high' | 'medium' | 'low'> = {
    'anomaly': 'high',
    'warning': 'medium',
  };
  
  const categoryMap: Record<DataSource, string> = {
    'finance_txn': 'Finance',
    'logistics_dly': 'Logistics',
    'iot_temp': 'IoT',
    'iot_pressure': 'IoT',
    'system_metric': 'System',
  };
  
  const titles: Record<DataSource, string> = {
    'finance_txn': 'Unusual spend pattern detected',
    'logistics_dly': 'Route deviation > threshold',
    'iot_temp': 'Sensor temperature spike',
    'iot_pressure': 'Pressure reading abnormal',
    'system_metric': 'Latency p99 exceeded threshold',
  };
  
  // Generate explainable AI insights - WHY this anomaly was detected
  const explanations: Record<DataSource, (val: string | number) => string> = {
    'finance_txn': (val) => {
      const amount = parseFloat(String(val).replace(/[$,]/g, ''));
      return `Transaction amount ${val} exceeds baseline by ${((amount / 2500) * 100 - 100).toFixed(0)}%. Pattern analysis shows this deviates 3.2σ from the 30-day moving average. Similar patterns previously indicated potential fraud or data entry errors. Recommended action: Manual review.`;
    },
    'logistics_dly': (val) => {
      const delay = parseInt(String(val).match(/\d+/)?.[0] || '0');
      return `Route delay of ${delay} minutes exceeds threshold (15 min). Historical data shows delays >20 minutes correlate with traffic incidents or vehicle issues. GPS tracking indicates deviation from optimal path. Root cause: Likely congestion on main corridor.`;
    },
    'iot_temp': (val) => {
      const temp = parseFloat(String(val).match(/[\d.]+/)?.[0] || '0');
      return `Temperature reading of ${val} is ${(temp - 65).toFixed(1)}°C above normal operating range (40-65°C). Thermal envelope breach detected. Historical correlation: Previous spikes preceded equipment failures by 4-6 hours. Predictive model confidence: 81%. Suggested action: Immediate inspection.`;
    },
    'iot_pressure': (val) => {
      const pressure = parseFloat(String(val).match(/[\d.]+/)?.[0] || '0');
      return `Pressure reading ${val} exceeds safety threshold by ${(pressure - 120).toFixed(0)} PSI. Rate of change analysis shows rapid increase over last 5 minutes. System baseline: 80-120 PSI. Anomaly detection algorithm flagged this as high-risk event. Potential causes: Valve malfunction or blockage.`;
    },
    'system_metric': (val) => {
      const latency = parseInt(String(val).match(/\d+/)?.[0] || '0');
      return `P99 latency of ${val} exceeds SLA threshold (300ms) by ${latency - 300}ms. Request queue depth analysis shows ${(latency / 300 * 100).toFixed(0)}% capacity utilization. Time-series decomposition indicates this is not a normal traffic spike. Root cause analysis points to downstream service degradation.`;
    },
  };
  
  return {
    id: generateId(),
    title: titles[event.source],
    description: `${event.source}: ${event.value}`,
    severity: severityMap[event.severity],
    category: categoryMap[event.source],
    timestamp: event.timestamp,
    resolved: false,
    explanation: explanations[event.source](event.value),
  };
};

export const useDataStream = () => {
  const [events, setEvents] = useState<DataEvent[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [metrics, setMetrics] = useState<AnalyticsMetrics>({
    ingestionRate: 0,
    activeSources: SOURCES.length,
    anomaliesCount: 0,
    throughputHistory: [],
    sourceDistribution: {},
  });
  
  const eventsRef = useRef<DataEvent[]>([]);
  const throughputWindow = useRef<number[]>([]);
  
  // Add new event
  const addEvent = useCallback(() => {
    const event = generateEvent();
    eventsRef.current = [event, ...eventsRef.current].slice(0, 100);
    setEvents([...eventsRef.current]);
    
    // Generate alert if needed
    const alert = generateAlert(event);
    if (alert) {
      setAlerts(prev => [alert, ...prev].slice(0, 20));
    }
    
    // Update throughput window
    throughputWindow.current = [...throughputWindow.current, 1].slice(-60);
    
    // Update metrics
    const now = new Date();
    const recentEvents = eventsRef.current.filter(e => 
      now.getTime() - e.timestamp.getTime() < 60000
    );
    
    const anomalyCount = eventsRef.current.filter(e => 
      e.severity === 'anomaly' && now.getTime() - e.timestamp.getTime() < 300000
    ).length;
    
    const sourceDist = eventsRef.current.reduce((acc, e) => {
      acc[e.source] = (acc[e.source] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    setMetrics({
      ingestionRate: Math.round(recentEvents.length / 60 * 10) / 10,
      activeSources: new Set(recentEvents.map(e => e.source)).size,
      anomaliesCount: anomalyCount,
      throughputHistory: throughputWindow.current,
      sourceDistribution: sourceDist,
    });
  }, []);
  
  // Start data stream
  useEffect(() => {
    // Generate initial events
    for (let i = 0; i < 20; i++) {
      const event = generateEvent();
      event.timestamp = new Date(Date.now() - i * 1000);
      eventsRef.current.push(event);
    }
    setEvents([...eventsRef.current]);
    
    // Start interval
    const interval = setInterval(() => {
      addEvent();
    }, 800 + Math.random() * 400);
    
    return () => clearInterval(interval);
  }, [addEvent]);
  
  // Resolve alert
  const resolveAlert = useCallback((alertId: string) => {
    setAlerts(prev => prev.filter(a => a.id !== alertId));
  }, []);
  
  // Resolve all alerts
  const resolveAllAlerts = useCallback(() => {
    setAlerts([]);
  }, []);
  
  return {
    events,
    alerts,
    metrics,
    resolveAlert,
    resolveAllAlerts,
  };
};
