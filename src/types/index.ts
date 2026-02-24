// Data Stream Types
export interface DataEvent {
  id: string;
  source: DataSource;
  value: string | number;
  timestamp: Date;
  severity: 'normal' | 'warning' | 'anomaly';
  metadata?: Record<string, any>;
}

export type DataSource = 
  | 'finance_txn' 
  | 'logistics_dly' 
  | 'iot_temp' 
  | 'iot_pressure'
  | 'system_metric';

export interface MetricTile {
  label: string;
  value: string | number;
  unit?: string;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: string;
}

// Alert Types
export interface Alert {
  id: string;
  title: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
  category: string;
  timestamp: Date;
  resolved: boolean;
  explanation?: string; // Explainable AI: Why this anomaly was detected
}

// Chart Types
export interface ChartDataPoint {
  timestamp: string;
  value: number;
  source?: string;
}

export interface TimeSeriesData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    color: string;
  }[];
}

// RAG / Chat Types
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  citations?: Citation[];
  thinking?: boolean;
}

export interface Citation {
  source: string;
  timestamp: string;
  snippet?: string;
}

// Recommendation Types
export interface Recommendation {
  id: string;
  category: string;
  title: string;
  description: string;
  confidence: number;
  impact: 'high' | 'medium' | 'low';
  actions: RecommendationAction[];
}

export interface RecommendationAction {
  label: string;
  type: 'primary' | 'secondary';
  onClick?: () => void;
}

// Analytics Types
export interface AnalyticsMetrics {
  ingestionRate: number;
  activeSources: number;
  anomaliesCount: number;
  throughputHistory: number[];
  sourceDistribution: Record<string, number>;
}

// System Status
export interface SystemStatus {
  online: boolean;
  lastUpdate: Date;
  latency: number;
}
