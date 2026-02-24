import { useState, useEffect, useCallback } from 'react';
import type { Recommendation, Alert, AnalyticsMetrics } from '@/types';

const generateId = () => Math.random().toString(36).substring(2, 9);

// Generate recommendations based on current state
const generateRecommendations = (
  alerts: Alert[],
  metrics: AnalyticsMetrics
): Recommendation[] => {
  const recommendations: Recommendation[] = [];
  
  // Check for high-value finance anomalies
  const financeAlerts = alerts.filter(a => a.category === 'Finance');
  if (financeAlerts.length > 0) {
    recommendations.push({
      id: generateId(),
      category: 'FINANCE',
      title: 'Increase fraud check threshold temporarily',
      description: 'Multiple unusual spend patterns detected. Temporarily lowering the auto-approval threshold will reduce risk exposure.',
      confidence: 72,
      impact: 'high',
      actions: [
        { label: 'Apply', type: 'primary' },
        { label: 'Details', type: 'secondary' },
      ],
    });
  }
  
  // Check for logistics delays
  const logisticsAlerts = alerts.filter(a => a.category === 'Logistics');
  if (logisticsAlerts.length > 0) {
    recommendations.push({
      id: generateId(),
      category: 'LOGISTICS',
      title: 'Reroute Fleet B to avoid congestion',
      description: 'Route deviation patterns suggest congestion on primary corridors. Alternative routing can save 12-15 minutes per delivery.',
      confidence: 87,
      impact: 'medium',
      actions: [
        { label: 'Apply', type: 'primary' },
        { label: 'Simulate', type: 'secondary' },
      ],
    });
  }
  
  // Check for IoT temperature spikes
  const iotAlerts = alerts.filter(a => a.category === 'IoT');
  if (iotAlerts.length > 0) {
    recommendations.push({
      id: generateId(),
      category: 'IOT',
      title: 'Schedule predictive maintenance for Sensor Cluster C',
      description: 'Temperature and pressure readings indicate potential equipment degradation. Proactive maintenance can prevent downtime.',
      confidence: 81,
      impact: 'high',
      actions: [
        { label: 'Schedule', type: 'primary' },
        { label: 'Snooze', type: 'secondary' },
      ],
    });
  }
  
  // Check system metrics
  if (metrics.ingestionRate > 15) {
    recommendations.push({
      id: generateId(),
      category: 'SYSTEM',
      title: 'Scale ingest workers by +2',
      description: 'Current ingestion rate is approaching capacity limits. Adding workers will maintain latency SLAs during peak load.',
      confidence: 91,
      impact: 'medium',
      actions: [
        { label: 'Apply', type: 'primary' },
        { label: 'Snooze', type: 'secondary' },
      ],
    });
  }
  
  // Default recommendation if nothing critical
  if (recommendations.length === 0) {
    recommendations.push({
      id: generateId(),
      category: 'OPTIMIZATION',
      title: 'Enable adaptive batching for finance stream',
      description: 'Current batch sizes are suboptimal. Adaptive batching can improve throughput by 15-20% without increasing latency.',
      confidence: 78,
      impact: 'low',
      actions: [
        { label: 'Apply', type: 'primary' },
        { label: 'Details', type: 'secondary' },
      ],
    });
  }
  
  return recommendations.slice(0, 3);
};

export const useRecommendations = (alerts: Alert[], metrics: AnalyticsMetrics) => {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [appliedRecommendations, setAppliedRecommendations] = useState<string[]>([]);
  
  // Update recommendations when alerts or metrics change
  useEffect(() => {
    const newRecommendations = generateRecommendations(alerts, metrics);
    setRecommendations(newRecommendations);
  }, [alerts, metrics]);
  
  const applyRecommendation = useCallback((id: string) => {
    setAppliedRecommendations(prev => [...prev, id]);
    setRecommendations(prev => prev.filter(r => r.id !== id));
  }, []);
  
  const snoozeRecommendation = useCallback((id: string) => {
    setRecommendations(prev => prev.filter(r => r.id !== id));
  }, []);
  
  return {
    recommendations,
    appliedRecommendations,
    applyRecommendation,
    snoozeRecommendation,
  };
};
