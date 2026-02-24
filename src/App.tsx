import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import { HeroSection } from '@/sections/HeroSection';
import { LiveStreamSection } from '@/sections/LiveStreamSection';
import { AnalyticsSection } from '@/sections/AnalyticsSection';
import { AlertsSection } from '@/sections/AlertsSection';
import { ChatSection } from '@/sections/ChatSection';
import { RecommendationsSection } from '@/sections/RecommendationsSection';
import { FooterSection } from '@/sections/FooterSection';

import { useDataStream } from '@/hooks/useDataStream';
import { useRAGChat } from '@/hooks/useRAGChat';
import { useRecommendations } from '@/hooks/useRecommendations';
import { useFilters } from '@/hooks/useFilters';

import { FilterPanel } from '@/components/FilterPanel';
import { ReportGenerator } from '@/components/ReportGenerator';
import { ScenarioSimulator } from '@/components/ScenarioSimulator';

import './App.css';

gsap.registerPlugin(ScrollTrigger);

function App() {
  // Data stream hook
  const { events, alerts, metrics, resolveAlert, resolveAllAlerts } = useDataStream();
  
  // Filter hook
  const { filters, setFilters, filteredEvents, filteredAlerts } = useFilters(events, alerts);
  
  // RAG Chat hook
  const { messages, isThinking, sendMessage, clearChat } = useRAGChat(filteredEvents, filteredAlerts);
  
  // Recommendations hook
  const { recommendations, applyRecommendation, snoozeRecommendation } = useRecommendations(filteredAlerts, metrics);
  
  // Ensure page starts at top on load
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);
  
  // Setup global scroll snap
  useEffect(() => {
    // Wait for all ScrollTriggers to be created
    const timeout = setTimeout(() => {
      const triggers = ScrollTrigger.getAll();
      const maxScroll = ScrollTrigger.maxScroll(window);
      
      if (!maxScroll || triggers.length === 0) return;
      
      // Build ranges from actual pinned sections
      const pinnedRanges = triggers
        .filter(st => st.vars.pin)
        .map(st => ({
          start: st.start / maxScroll,
          end: (st.end ?? st.start) / maxScroll,
          center: (st.start + ((st.end ?? st.start) - st.start) * 0.5) / maxScroll,
        }));
      
      // Create global snap
      ScrollTrigger.create({
        snap: {
          snapTo: (value: number) => {
            // Check if within any pinned range (with buffer)
            const inPinned = pinnedRanges.some(
              r => value >= r.start - 0.02 && value <= r.end + 0.02
            );
            
            if (!inPinned) return value; // Free scroll for non-pinned sections
            
            // Find nearest pinned center
            const target = pinnedRanges.reduce(
              (closest, r) =>
                Math.abs(r.center - value) < Math.abs(closest - value)
                  ? r.center
                  : closest,
              pinnedRanges[0]?.center ?? 0
            );
            
            return target;
          },
          duration: { min: 0.15, max: 0.35 },
          delay: 0,
          ease: 'power2.out',
        },
      });
    }, 100);
    
    return () => {
      clearTimeout(timeout);
      ScrollTrigger.getAll().forEach(st => st.kill());
    };
  }, []);
  
  return (
    <div className="min-h-screen bg-navy-500 text-white relative">
      {/* Floating Control Panel */}
      <div className="fixed top-20 right-4 z-40 flex flex-col gap-3">
        <FilterPanel 
          filters={filters} 
          onFilterChange={setFilters}
        />
        <ScenarioSimulator 
          currentMetrics={metrics}
        />
        <ReportGenerator 
          events={events}
          alerts={alerts}
          metrics={metrics}
        />
      </div>
      
      {/* Main content */}
      <main className="relative z-10 pt-14">
        {/* Hero Section */}
        <HeroSection metrics={metrics} />
        
        {/* Live Stream Section */}
        <LiveStreamSection events={filteredEvents} />
        
        {/* Analytics Dashboard */}
        <AnalyticsSection events={filteredEvents} />
        
        {/* Alerts Panel */}
        <AlertsSection 
          alerts={filteredAlerts} 
          onResolve={resolveAlert}
          onResolveAll={resolveAllAlerts}
        />
        
        {/* RAG Chat Section */}
        <ChatSection 
          messages={messages}
          isThinking={isThinking}
          onSendMessage={sendMessage}
          onClearChat={clearChat}
        />
        
        {/* Recommendations Section */}
        <RecommendationsSection 
          recommendations={recommendations}
          onApply={applyRecommendation}
          onSnooze={snoozeRecommendation}
        />
        
        {/* Footer */}
        <FooterSection />
      </main>
    </div>
  );
}

export default App;
