import { useState, useCallback } from 'react';
import type { ChatMessage, Citation, DataEvent, Alert } from '@/types';

const generateId = () => Math.random().toString(36).substring(2, 9);

// Mock RAG responses based on query context
const generateRAGResponse = (
  query: string,
  events: DataEvent[],
  alerts: Alert[]
): { content: string; citations: Citation[] } => {
  const lowerQuery = query.toLowerCase();
  const citations: Citation[] = [];
  
  // Get recent events for context
  const recentEvents = events.slice(0, 10);
  const recentAlerts = alerts.slice(0, 5);
  
  // Pattern matching for different query types
  if (lowerQuery.includes('spike') || lowerQuery.includes('peak')) {
    const financeEvents = recentEvents.filter(e => e.source === 'finance_txn');
    const highValueEvent = financeEvents.find(e => {
      const val = parseFloat(String(e.value).replace(/[$,]/g, ''));
      return val > 3000;
    });
    
    if (highValueEvent) {
      citations.push({
        source: highValueEvent.source,
        timestamp: highValueEvent.timestamp.toTimeString().split(' ')[0],
        snippet: `Value: ${highValueEvent.value}`,
      });
      
      return {
        content: `A batch of high-value finance transactions triggered the spike. The largest transaction was **${highValueEvent.value}** at ${highValueEvent.timestamp.toTimeString().split(' ')[0]}. This represents a significant increase from the baseline. No anomalies were flagged during this period.`,
        citations,
      };
    }
  }
  
  if (lowerQuery.includes('alert') || lowerQuery.includes('anomaly')) {
    if (recentAlerts.length > 0) {
      recentAlerts.slice(0, 3).forEach(alert => {
        citations.push({
          source: alert.category,
          timestamp: alert.timestamp.toTimeString().split(' ')[0],
          snippet: alert.title,
        });
      });
      
      return {
        content: `There are currently **${recentAlerts.length} unresolved alerts**: ${recentAlerts.map(a => a.title).join(', ')}. The most critical is from ${recentAlerts[0].category} detected at ${recentAlerts[0].timestamp.toTimeString().split(' ')[0]}.`,
        citations,
      };
    }
    
    return {
      content: 'No active alerts at the moment. All systems are operating within normal parameters.',
      citations: [],
    };
  }
  
  if (lowerQuery.includes('summary') || lowerQuery.includes('overview')) {
    const sourceCounts = recentEvents.reduce((acc, e) => {
      acc[e.source] = (acc[e.source] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return {
      content: `In the last few minutes, I've processed **${recentEvents.length} events** across ${Object.keys(sourceCounts).length} data sources. Finance transactions dominate the stream (${sourceCounts['finance_txn'] || 0} events), followed by logistics (${sourceCounts['logistics_dly'] || 0}) and IoT sensors (${(sourceCounts['iot_temp'] || 0) + (sourceCounts['iot_pressure'] || 0)}). System metrics are stable.`,
      citations: recentEvents.slice(0, 3).map(e => ({
        source: e.source,
        timestamp: e.timestamp.toTimeString().split(' ')[0],
      })),
    };
  }
  
  if (lowerQuery.includes('predict') || lowerQuery.includes('forecast')) {
    return {
      content: 'Based on the current throughput patterns and historical data, I predict an **8% increase** in event volume over the next 10 minutes. Finance transaction volume typically peaks around this time. No significant anomaly risk is forecasted.',
      citations: [{
        source: 'analytics_engine',
        timestamp: new Date().toTimeString().split(' ')[0],
      }],
    };
  }
  
  if (lowerQuery.includes('finance') || lowerQuery.includes('transaction')) {
    const financeEvents = recentEvents.filter(e => e.source === 'finance_txn');
    const totalValue = financeEvents.reduce((sum, e) => {
      const val = parseFloat(String(e.value).replace(/[$,]/g, ''));
      return sum + (isNaN(val) ? 0 : val);
    }, 0);
    
    if (financeEvents.length > 0) {
      citations.push({
        source: 'finance_txn',
        timestamp: financeEvents[0].timestamp.toTimeString().split(' ')[0],
        snippet: `Total volume: $${totalValue.toFixed(2)}`,
      });
    }
    
    return {
      content: `Finance stream shows **${financeEvents.length} recent transactions** with a total volume of **$${totalValue.toFixed(2)}**. Average transaction size is $${(totalValue / financeEvents.length).toFixed(2)}. No fraud patterns detected.`,
      citations,
    };
  }
  
  if (lowerQuery.includes('logistics') || lowerQuery.includes('route') || lowerQuery.includes('delivery')) {
    const logisticsEvents = recentEvents.filter(e => e.source === 'logistics_dly');
    const delays = logisticsEvents.map(e => {
      const match = String(e.value).match(/\+(\d+)min/);
      return match ? parseInt(match[1]) : 0;
    });
    const avgDelay = delays.length > 0 ? delays.reduce((a, b) => a + b, 0) / delays.length : 0;
    
    return {
      content: `Logistics monitoring shows **${logisticsEvents.length} route updates** with an average delay of **${avgDelay.toFixed(1)} minutes**. ${avgDelay > 10 ? 'Delays are above normal threshold - consider rerouting.' : 'Routes are performing within acceptable parameters.'}`,
      citations: logisticsEvents.slice(0, 2).map(e => ({
        source: e.source,
        timestamp: e.timestamp.toTimeString().split(' ')[0],
      })),
    };
  }
  
  // Default response
  return {
    content: `I've analyzed the current data streams. The system is processing events from ${new Set(recentEvents.map(e => e.source)).size} sources with normal throughput. Is there a specific metric or time window you'd like me to investigate?`,
    citations: recentEvents.slice(0, 2).map(e => ({
      source: e.source,
      timestamp: e.timestamp.toTimeString().split(' ')[0],
    })),
  };
};

export const useRAGChat = (events: DataEvent[], alerts: Alert[]) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: generateId(),
      role: 'assistant',
      content: 'Hello! I\'m your IntelliStream assistant. I have access to the live data streams and can help you analyze patterns, investigate anomalies, and get insights. What would you like to know?',
      timestamp: new Date(),
    },
  ]);
  const [isThinking, setIsThinking] = useState(false);
  
  const sendMessage = useCallback(async (content: string) => {
    // Add user message
    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    setIsThinking(true);
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 600));
    
    // Generate RAG response
    const { content: responseContent, citations } = generateRAGResponse(content, events, alerts);
    
    const assistantMessage: ChatMessage = {
      id: generateId(),
      role: 'assistant',
      content: responseContent,
      timestamp: new Date(),
      citations,
    };
    
    setMessages(prev => [...prev, assistantMessage]);
    setIsThinking(false);
  }, [events, alerts]);
  
  const clearChat = useCallback(() => {
    setMessages([{
      id: generateId(),
      role: 'assistant',
      content: 'Chat cleared. How can I help you today?',
      timestamp: new Date(),
    }]);
  }, []);
  
  return {
    messages,
    isThinking,
    sendMessage,
    clearChat,
  };
};
