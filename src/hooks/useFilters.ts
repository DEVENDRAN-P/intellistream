import { useState, useMemo } from 'react';
import type { DataEvent, Alert } from '@/types';
import type { FilterOptions } from '@/components/FilterPanel';

export const useFilters = (events: DataEvent[], alerts: Alert[]) => {
  const [filters, setFilters] = useState<FilterOptions>({
    timeRange: 'all',
    categories: ['Finance', 'Logistics', 'IoT', 'System'],
    severities: ['high', 'medium', 'low'],
  });
  
  const filteredEvents = useMemo(() => {
    let filtered = [...events];
    
    // Time range filter
    if (filters.timeRange !== 'all') {
      const now = new Date();
      const timeMap = {
        '5m': 5 * 60 * 1000,
        '15m': 15 * 60 * 1000,
        '30m': 30 * 60 * 1000,
        '1h': 60 * 60 * 1000,
      };
      
      const timeLimit = timeMap[filters.timeRange as keyof typeof timeMap];
      filtered = filtered.filter(e => 
        now.getTime() - e.timestamp.getTime() <= timeLimit
      );
    }
    
    // Category filter (map source to category)
    const categoryMap: Record<string, string> = {
      finance_txn: 'Finance',
      logistics_dly: 'Logistics',
      iot_temp: 'IoT',
      iot_pressure: 'IoT',
      system_metric: 'System',
    };
    
    filtered = filtered.filter(e => {
      const category = categoryMap[e.source];
      return filters.categories.includes(category);
    });
    
    return filtered;
  }, [events, filters]);
  
  const filteredAlerts = useMemo(() => {
    let filtered = [...alerts];
    
    // Time range filter
    if (filters.timeRange !== 'all') {
      const now = new Date();
      const timeMap = {
        '5m': 5 * 60 * 1000,
        '15m': 15 * 60 * 1000,
        '30m': 30 * 60 * 1000,
        '1h': 60 * 60 * 1000,
      };
      
      const timeLimit = timeMap[filters.timeRange as keyof typeof timeMap];
      filtered = filtered.filter(a => 
        now.getTime() - a.timestamp.getTime() <= timeLimit
      );
    }
    
    // Category filter
    filtered = filtered.filter(a => 
      filters.categories.includes(a.category)
    );
    
    // Severity filter
    filtered = filtered.filter(a => 
      filters.severities.includes(a.severity)
    );
    
    return filtered;
  }, [alerts, filters]);
  
  return {
    filters,
    setFilters,
    filteredEvents,
    filteredAlerts,
  };
};
