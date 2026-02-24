import { useState } from 'react';
import { PlayCircle, TrendingUp, TrendingDown, AlertTriangle, DollarSign, Truck, Thermometer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import type { AnalyticsMetrics } from '@/types';

interface ScenarioSimulatorProps {
  currentMetrics: AnalyticsMetrics;
}

interface SimulationParams {
  transactionVolume: number; // -50% to +200%
  deliveryDelays: number; // -50% to +200%
  iotTemperature: number; // -20% to +50%
  systemLoad: number; // -50% to +200%
}

interface SimulationResult {
  metric: string;
  current: string;
  predicted: string;
  change: number;
  risk: 'low' | 'medium' | 'high';
  impact: string;
}

const calculateSimulation = (
  params: SimulationParams,
  currentMetrics: AnalyticsMetrics
): SimulationResult[] => {
  const results: SimulationResult[] = [];
  
  // Transaction Volume Impact
  const txnMultiplier = 1 + (params.transactionVolume / 100);
  const newTxnRate = currentMetrics.ingestionRate * txnMultiplier;
  const txnChange = ((newTxnRate - currentMetrics.ingestionRate) / currentMetrics.ingestionRate) * 100;
  results.push({
    metric: 'Transaction Throughput',
    current: `${currentMetrics.ingestionRate.toFixed(1)}k evt/s`,
    predicted: `${newTxnRate.toFixed(1)}k evt/s`,
    change: txnChange,
    risk: txnMultiplier > 1.5 ? 'high' : txnMultiplier > 1.2 ? 'medium' : 'low',
    impact: txnMultiplier > 1.5 
      ? 'System capacity limits may be exceeded. Consider scaling infrastructure.'
      : txnMultiplier > 1.2
      ? 'Increased load but within acceptable range. Monitor closely.'
      : 'Normal operating conditions. No action required.',
  });
  
  // Delivery Delays Impact
  const delayMultiplier = 1 + (params.deliveryDelays / 100);
  const baseDelay = 8; // minutes average
  const newDelay = baseDelay * delayMultiplier;
  const delayChange = ((newDelay - baseDelay) / baseDelay) * 100;
  results.push({
    metric: 'Average Delivery Delay',
    current: `${baseDelay.toFixed(0)} min`,
    predicted: `${newDelay.toFixed(0)} min`,
    change: delayChange,
    risk: delayMultiplier > 1.5 ? 'high' : delayMultiplier > 1.2 ? 'medium' : 'low',
    impact: delayMultiplier > 1.5
      ? 'Critical delays expected. Recommend rerouting and additional fleet deployment.'
      : delayMultiplier > 1.2
      ? 'Moderate delays. Consider alternative routes for high-priority deliveries.'
      : 'Delays within acceptable SLA. Continue normal operations.',
  });
  
  // IoT Temperature Impact
  const tempMultiplier = 1 + (params.iotTemperature / 100);
  const baseTemp = 55; // °C
  const newTemp = baseTemp * tempMultiplier;
  const tempChange = ((newTemp - baseTemp) / baseTemp) * 100;
  const anomalyRisk = newTemp > 70 ? 'high' : newTemp > 65 ? 'medium' : 'low';
  results.push({
    metric: 'IoT Sensor Temperature',
    current: `${baseTemp.toFixed(1)}°C`,
    predicted: `${newTemp.toFixed(1)}°C`,
    change: tempChange,
    risk: anomalyRisk,
    impact: newTemp > 70
      ? 'Critical temperature threshold breach. Immediate equipment inspection required.'
      : newTemp > 65
      ? 'Approaching critical threshold. Schedule preventive maintenance.'
      : 'Temperature within safe operating range.',
  });
  
  // System Load Impact
  const loadMultiplier = 1 + (params.systemLoad / 100);
  const baseLatency = 180; // ms
  const newLatency = baseLatency * loadMultiplier;
  const latencyChange = ((newLatency - baseLatency) / baseLatency) * 100;
  const newAnomalies = Math.round(currentMetrics.anomaliesCount * (loadMultiplier * 1.5));
  results.push({
    metric: 'System Latency',
    current: `${baseLatency} ms`,
    predicted: `${Math.round(newLatency)} ms`,
    change: latencyChange,
    risk: newLatency > 300 ? 'high' : newLatency > 250 ? 'medium' : 'low',
    impact: newLatency > 300
      ? `SLA breach likely. Predicted ${newAnomalies} anomalies. Scale horizontal resources immediately.`
      : newLatency > 250
      ? 'Latency approaching threshold. Monitor for degradation patterns.'
      : 'System performance within acceptable parameters.',
  });
  
  // Overall System Health Score
  const healthFactors = [
    txnMultiplier > 1.5 ? 0 : txnMultiplier > 1.2 ? 0.7 : 1,
    delayMultiplier > 1.5 ? 0 : delayMultiplier > 1.2 ? 0.6 : 1,
    anomalyRisk === 'high' ? 0.3 : anomalyRisk === 'medium' ? 0.7 : 1,
    newLatency > 300 ? 0.2 : newLatency > 250 ? 0.6 : 1,
  ];
  const avgHealth = (healthFactors.reduce((a, b) => a + b, 0) / healthFactors.length) * 100;
  const currentHealth = 95;
  results.push({
    metric: 'Overall System Health',
    current: `${currentHealth}%`,
    predicted: `${Math.round(avgHealth)}%`,
    change: avgHealth - currentHealth,
    risk: avgHealth < 60 ? 'high' : avgHealth < 80 ? 'medium' : 'low',
    impact: avgHealth < 60
      ? 'Critical: Multiple systems at risk. Immediate intervention required.'
      : avgHealth < 80
      ? 'Warning: System degradation detected. Proactive measures recommended.'
      : 'Healthy: All systems operating within normal parameters.',
  });
  
  return results;
};

export const ScenarioSimulator = ({ currentMetrics }: ScenarioSimulatorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [results, setResults] = useState<SimulationResult[] | null>(null);
  
  const [params, setParams] = useState<SimulationParams>({
    transactionVolume: 0,
    deliveryDelays: 0,
    iotTemperature: 0,
    systemLoad: 0,
  });
  
  const handleSimulate = () => {
    setIsSimulating(true);
    
    // Simulate AI processing time
    setTimeout(() => {
      const simulationResults = calculateSimulation(params, currentMetrics);
      setResults(simulationResults);
      setIsSimulating(false);
    }, 1500);
  };
  
  const handleReset = () => {
    setParams({
      transactionVolume: 0,
      deliveryDelays: 0,
      iotTemperature: 0,
      systemLoad: 0,
    });
    setResults(null);
  };
  
  const getRiskColor = (risk: 'low' | 'medium' | 'high') => {
    switch (risk) {
      case 'high':
        return 'text-purple-400 bg-purple-500/10 border-purple-500/30';
      case 'medium':
        return 'text-signal-orange bg-signal-orange/10 border-signal-orange/30';
      case 'low':
        return 'text-signal-green bg-signal-green/10 border-signal-green/30';
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          size="sm"
          className="gap-2 bg-signal-orange/20 border border-signal-orange/30 text-signal-orange hover:bg-signal-orange/30 hover:border-signal-orange/40"
        >
          <PlayCircle className="w-4 h-4" />
          <span>Scenario Simulator</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto bg-navy-300 border-cyan-500/30">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-white">
            <PlayCircle className="w-5 h-5 text-signal-orange" />
            What-If Scenario Simulator
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Adjust parameters to predict system behavior and outcomes
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Parameter Controls */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-white mb-3">Adjust Parameters</h3>
            
            {/* Transaction Volume */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2 text-sm text-gray-300">
                  <DollarSign className="w-4 h-4 text-cyan-400" />
                  Transaction Volume
                </Label>
                <span className="text-sm font-mono text-cyan-400">
                  {params.transactionVolume > 0 ? '+' : ''}{params.transactionVolume}%
                </span>
              </div>
              <Slider
                value={[params.transactionVolume]}
                onValueChange={(value) => setParams({ ...params, transactionVolume: value[0] })}
                min={-50}
                max={200}
                step={10}
                className="w-full"
              />
            </div>
            
            {/* Delivery Delays */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2 text-sm text-gray-300">
                  <Truck className="w-4 h-4 text-signal-green" />
                  Delivery Delays
                </Label>
                <span className="text-sm font-mono text-signal-green">
                  {params.deliveryDelays > 0 ? '+' : ''}{params.deliveryDelays}%
                </span>
              </div>
              <Slider
                value={[params.deliveryDelays]}
                onValueChange={(value) => setParams({ ...params, deliveryDelays: value[0] })}
                min={-50}
                max={200}
                step={10}
                className="w-full"
              />
            </div>
            
            {/* IoT Temperature */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2 text-sm text-gray-300">
                  <Thermometer className="w-4 h-4 text-signal-orange" />
                  IoT Temperature
                </Label>
                <span className="text-sm font-mono text-signal-orange">
                  {params.iotTemperature > 0 ? '+' : ''}{params.iotTemperature}%
                </span>
              </div>
              <Slider
                value={[params.iotTemperature]}
                onValueChange={(value) => setParams({ ...params, iotTemperature: value[0] })}
                min={-20}
                max={50}
                step={5}
                className="w-full"
              />
            </div>
            
            {/* System Load */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2 text-sm text-gray-300">
                  <AlertTriangle className="w-4 h-4 text-purple-400" />
                  System Load
                </Label>
                <span className="text-sm font-mono text-purple-400">
                  {params.systemLoad > 0 ? '+' : ''}{params.systemLoad}%
                </span>
              </div>
              <Slider
                value={[params.systemLoad]}
                onValueChange={(value) => setParams({ ...params, systemLoad: value[0] })}
                min={-50}
                max={200}
                step={10}
                className="w-full"
              />
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <Button
              onClick={handleSimulate}
              disabled={isSimulating}
              className="flex-1 bg-signal-orange hover:bg-signal-orange/80 text-white"
            >
              {isSimulating ? 'Simulating...' : 'Run Simulation'}
            </Button>
            <Button
              onClick={handleReset}
              variant="outline"
              className="border-cyan-500/30 text-gray-300 hover:border-cyan-400 hover:text-cyan-400"
            >
              Reset
            </Button>
          </div>
          
          {/* Results */}
          {isSimulating && (
            <div className="flex flex-col items-center justify-center py-8 space-y-3">
              <PlayCircle className="w-8 h-8 text-signal-orange animate-pulse" />
              <p className="text-gray-400 text-sm">Running predictive analysis...</p>
            </div>
          )}
          
          {results && !isSimulating && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium text-white mb-3">Predicted Outcomes</h3>
              {results.map((result, index) => (
                <div
                  key={index}
                  className="p-4 rounded-lg bg-navy-200/50 border border-cyan-500/20 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-white">{result.metric}</span>
                    <span className={`
                      text-xs px-2 py-1 rounded-full border font-medium uppercase
                      ${getRiskColor(result.risk)}
                    `}>
                      {result.risk} Risk
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-3 text-sm">
                    <div>
                      <span className="text-gray-500 text-xs">Current</span>
                      <p className="font-mono text-gray-300">{result.current}</p>
                    </div>
                    <div>
                      <span className="text-gray-500 text-xs">Predicted</span>
                      <p className="font-mono text-cyan-400">{result.predicted}</p>
                    </div>
                    <div>
                      <span className="text-gray-500 text-xs">Change</span>
                      <div className="flex items-center gap-1">
                        {result.change > 0 ? (
                          <TrendingUp className="w-3 h-3 text-purple-400" />
                        ) : result.change < 0 ? (
                          <TrendingDown className="w-3 h-3 text-signal-green" />
                        ) : null}
                        <p className={`font-mono ${
                          result.change > 0 ? 'text-purple-400' : result.change < 0 ? 'text-signal-green' : 'text-gray-400'
                        }`}>
                          {result.change > 0 ? '+' : ''}{result.change.toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <p className="text-xs text-gray-400 leading-relaxed">
                    {result.impact}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
