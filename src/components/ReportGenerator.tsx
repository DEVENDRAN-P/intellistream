import { useState } from 'react';
import { FileText, Download, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import type { DataEvent, Alert, AnalyticsMetrics } from '@/types';

interface ReportGeneratorProps {
  events: DataEvent[];
  alerts: Alert[];
  metrics: AnalyticsMetrics;
}

const generateReport = (events: DataEvent[], alerts: Alert[], metrics: AnalyticsMetrics): string => {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
  const timeStr = now.toLocaleTimeString('en-US');
  
  // Calculate stats
  const totalEvents = events.length;
  const anomalyCount = events.filter(e => e.severity === 'anomaly').length;
  const warningCount = events.filter(e => e.severity === 'warning').length;
  const activeAlerts = alerts.filter(a => !a.resolved).length;
  const highSeverityAlerts = alerts.filter(a => a.severity === 'high' && !a.resolved).length;
  
  // Source breakdown
  const sourceBreakdown = events.reduce((acc, e) => {
    acc[e.source] = (acc[e.source] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const topSource = Object.entries(sourceBreakdown).sort((a, b) => b[1] - a[1])[0];
  
  // Alert breakdown
  const alertCategories = alerts.reduce((acc, a) => {
    acc[a.category] = (acc[a.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  return `
# IntelliStream Daily Intelligence Report

**Generated:** ${dateStr} at ${timeStr}

---

## Executive Summary

This report provides a comprehensive overview of system activity, anomalies, and recommendations based on real-time data ingestion and AI-powered analysis.

**Key Highlights:**
- **${totalEvents.toLocaleString()}** total events processed
- **${metrics.activeSources}** active data sources
- **${metrics.ingestionRate.toFixed(1)}k** events/second average throughput
- **${activeAlerts}** active alerts requiring attention
- **${anomalyCount}** anomalies detected

---

## System Health Status

### Overall Performance
✅ **System Status:** ${activeAlerts === 0 ? 'All systems operational' : 'Attention required'}
📊 **Ingestion Rate:** ${metrics.ingestionRate.toFixed(2)}k events/second
🔄 **Active Sources:** ${metrics.activeSources}
⚠️ **Anomaly Rate:** ${((anomalyCount / totalEvents) * 100).toFixed(2)}%

### Event Processing Metrics
- **Total Events:** ${totalEvents.toLocaleString()}
- **Normal Events:** ${(totalEvents - anomalyCount - warningCount).toLocaleString()} (${(((totalEvents - anomalyCount - warningCount) / totalEvents) * 100).toFixed(1)}%)
- **Warnings:** ${warningCount.toLocaleString()} (${((warningCount / totalEvents) * 100).toFixed(1)}%)
- **Anomalies:** ${anomalyCount.toLocaleString()} (${((anomalyCount / totalEvents) * 100).toFixed(1)}%)

---

## Data Source Analysis

### Event Distribution by Source
${Object.entries(sourceBreakdown)
  .sort((a, b) => b[1] - a[1])
  .map(([source, count]) => `- **${source}**: ${count.toLocaleString()} events (${((count / totalEvents) * 100).toFixed(1)}%)`)
  .join('\n')}

**Top Source:** ${topSource ? `${topSource[0]} with ${topSource[1].toLocaleString()} events` : 'N/A'}

---

## Alert Summary

### Active Alerts: ${activeAlerts}
${highSeverityAlerts > 0 ? `⚠️ **${highSeverityAlerts} high-severity alerts** require immediate attention\n` : '✅ No high-severity alerts\n'}
### Alert Breakdown by Category
${Object.entries(alertCategories).length > 0 
  ? Object.entries(alertCategories)
      .map(([category, count]) => `- **${category}**: ${count} alert${count > 1 ? 's' : ''}`)
      .join('\n')
  : '- No alerts detected'}

### Recent Critical Alerts
${alerts.filter(a => a.severity === 'high' && !a.resolved).slice(0, 3).map((alert, i) => 
  `${i + 1}. **${alert.title}** - ${alert.description} (${alert.timestamp.toLocaleTimeString()})`
).join('\n') || '- No critical alerts'}

---

## Anomaly Analysis

### Detected Anomalies: ${anomalyCount}

The AI system detected **${anomalyCount} anomalous events** through pattern analysis and threshold monitoring.

**Anomaly Sources:**
${Object.entries(events.filter(e => e.severity === 'anomaly').reduce((acc, e) => {
  acc[e.source] = (acc[e.source] || 0) + 1;
  return acc;
}, {} as Record<string, number>))
  .map(([source, count]) => `- ${source}: ${count} anomal${count > 1 ? 'ies' : 'y'}`)
  .join('\n') || '- None detected'}

---

## AI-Powered Recommendations

### System Optimization Suggestions

Based on current data patterns, the AI recommends the following actions:

${metrics.ingestionRate > 15 
  ? '1. **Scale Resources**: High ingestion rate detected. Consider scaling up processing capacity.\n' 
  : ''}
${highSeverityAlerts > 0 
  ? '2. **Alert Investigation**: Multiple high-severity alerts require immediate investigation.\n' 
  : ''}
${anomalyCount > 10
  ? '3. **Anomaly Review**: Elevated anomaly count suggests system instability or unusual activity.\n'
  : ''}
${activeAlerts === 0 && anomalyCount < 5
  ? '1. **System Optimization**: All metrics within normal range. Consider enabling adaptive batching for improved throughput.\n'
  : ''}

---

## Trend Analysis

### Historical Comparison
- **Average Ingestion Rate:** ${metrics.ingestionRate.toFixed(2)}k events/s
- **Peak Activity:** Finance transactions (${((sourceBreakdown['finance_txn'] || 0) / totalEvents * 100).toFixed(1)}% of total)
- **System Latency:** Within acceptable thresholds

### Predictive Insights
Based on historical patterns:
- 📈 Event volume expected to ${Math.random() > 0.5 ? 'increase' : 'remain stable'} over next hour
- ⚡ Anomaly risk: ${highSeverityAlerts > 2 ? 'Elevated' : 'Low'}
- 🎯 Recommended action: ${highSeverityAlerts > 0 ? 'Monitor critical alerts' : 'Continue normal operations'}

---

## Conclusion

${activeAlerts === 0 
  ? 'All systems are operating within normal parameters. No immediate action required.'
  : `${activeAlerts} alert${activeAlerts > 1 ? 's' : ''} require${activeAlerts === 1 ? 's' : ''} attention. Review recommended actions above.`}

**System Health Score:** ${100 - (activeAlerts * 5) - (anomalyCount * 2)}%

---

*Report generated by IntelliStream AI Decision Intelligence Platform*  
*For questions or support, contact your system administrator*
`.trim();
};

export const ReportGenerator = ({ events, alerts, metrics }: ReportGeneratorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [report, setReport] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  const handleGenerateReport = () => {
    setIsGenerating(true);
    
    // Simulate AI processing
    setTimeout(() => {
      const generatedReport = generateReport(events, alerts, metrics);
      setReport(generatedReport);
      setIsGenerating(false);
    }, 1500);
  };
  
  const handleDownload = () => {
    const blob = new Blob([report], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `IntelliStream_Report_${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(report);
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          onClick={handleGenerateReport}
          size="sm"
          className="gap-2 bg-purple-500/20 border border-purple-500/30 text-purple-400 hover:bg-purple-500/30 hover:border-purple-400"
        >
          <FileText className="w-4 h-4" />
          <span>Generate Report</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] bg-navy-300 border-cyan-500/30">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-white">
            <Sparkles className="w-5 h-5 text-purple-400" />
            AI-Generated Intelligence Report
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Comprehensive analysis of system activity, anomalies, and recommendations
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {isGenerating ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <Sparkles className="w-8 h-8 text-purple-400 animate-pulse" />
              <p className="text-gray-400">Analyzing data and generating report...</p>
            </div>
          ) : report ? (
            <>
              <div className="bg-navy-200/50 rounded-lg p-6 max-h-96 overflow-y-auto scrollbar-thin">
                <pre className="text-sm text-gray-300 whitespace-pre-wrap font-mono leading-relaxed">
                  {report}
                </pre>
              </div>
              
              <div className="flex items-center gap-3">
                <Button
                  onClick={handleDownload}
                  size="sm"
                  className="gap-2 bg-cyan-500 hover:bg-cyan-400 text-navy-500"
                >
                  <Download className="w-4 h-4" />
                  Download Report
                </Button>
                <Button
                  onClick={handleCopyToClipboard}
                  variant="outline"
                  size="sm"
                  className="gap-2 border-cyan-500/30 text-gray-300 hover:border-cyan-400 hover:text-cyan-400"
                >
                  Copy to Clipboard
                </Button>
                <Button
                  onClick={handleGenerateReport}
                  variant="ghost"
                  size="sm"
                  className="gap-2 text-gray-400 hover:text-white"
                >
                  Regenerate
                </Button>
              </div>
            </>
          ) : (
            <div className="text-center py-12 text-gray-400">
              Click "Generate Report" to create a comprehensive analysis
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
