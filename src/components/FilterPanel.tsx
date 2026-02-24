import { useState } from 'react';
import { Filter, Calendar, Tag, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

export interface FilterOptions {
  timeRange: '5m' | '15m' | '30m' | '1h' | 'all';
  categories: string[];
  severities: ('high' | 'medium' | 'low')[];
}

interface FilterPanelProps {
  filters: FilterOptions;
  onFilterChange: (filters: FilterOptions) => void;
  availableCategories?: string[];
}

export const FilterPanel = ({ 
  filters, 
  onFilterChange,
  availableCategories = ['Finance', 'Logistics', 'IoT', 'System']
}: FilterPanelProps) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const timeRanges = [
    { value: '5m', label: 'Last 5 minutes' },
    { value: '15m', label: 'Last 15 minutes' },
    { value: '30m', label: 'Last 30 minutes' },
    { value: '1h', label: 'Last 1 hour' },
    { value: 'all', label: 'All time' },
  ];
  
  const severityLevels = [
    { value: 'high', label: 'High', color: 'text-purple-400' },
    { value: 'medium', label: 'Medium', color: 'text-signal-orange' },
    { value: 'low', label: 'Low', color: 'text-cyan-400' },
  ];
  
  const toggleCategory = (category: string) => {
    const newCategories = filters.categories.includes(category)
      ? filters.categories.filter(c => c !== category)
      : [...filters.categories, category];
    
    onFilterChange({ ...filters, categories: newCategories });
  };
  
  const toggleSeverity = (severity: 'high' | 'medium' | 'low') => {
    const newSeverities = filters.severities.includes(severity)
      ? filters.severities.filter(s => s !== severity)
      : [...filters.severities, severity];
    
    onFilterChange({ ...filters, severities: newSeverities });
  };
  
  const resetFilters = () => {
    onFilterChange({
      timeRange: 'all',
      categories: availableCategories,
      severities: ['high', 'medium', 'low'],
    });
  };
  
  const activeFilterCount = 
    (filters.timeRange !== 'all' ? 1 : 0) +
    (filters.categories.length < availableCategories.length ? 1 : 0) +
    (filters.severities.length < 3 ? 1 : 0);
  
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 border-cyan-500/30 text-gray-300 hover:border-cyan-400 hover:text-cyan-400"
        >
          <Filter className="w-4 h-4" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="ml-1 px-1.5 py-0.5 text-xs rounded-full bg-cyan-500/20 text-cyan-400">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 bg-navy-300 border-cyan-500/30" align="end">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <h4 className="font-display font-medium text-white">Filter Options</h4>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="text-xs text-gray-400 hover:text-cyan-400"
            >
              Reset
            </Button>
          </div>
          
          {/* Time Range */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm text-gray-300">
              <Calendar className="w-4 h-4 text-cyan-400" />
              Time Range
            </Label>
            <div className="space-y-1">
              {timeRanges.map((range) => (
                <button
                  key={range.value}
                  onClick={() => onFilterChange({ ...filters, timeRange: range.value as any })}
                  className={`
                    w-full text-left px-3 py-2 rounded-md text-sm transition-colors
                    ${filters.timeRange === range.value
                      ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                      : 'text-gray-400 hover:bg-navy-200/50 hover:text-white'
                    }
                  `}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>
          
          {/* Categories */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm text-gray-300">
              <Tag className="w-4 h-4 text-cyan-400" />
              Categories
            </Label>
            <div className="space-y-2">
              {availableCategories.map((category) => (
                <div key={category} className="flex items-center gap-2">
                  <Checkbox
                    id={`category-${category}`}
                    checked={filters.categories.includes(category)}
                    onCheckedChange={() => toggleCategory(category)}
                    className="border-cyan-500/30"
                  />
                  <label
                    htmlFor={`category-${category}`}
                    className="text-sm text-gray-300 cursor-pointer"
                  >
                    {category}
                  </label>
                </div>
              ))}
            </div>
          </div>
          
          {/* Severity Levels */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2 text-sm text-gray-300">
              <AlertTriangle className="w-4 h-4 text-cyan-400" />
              Severity Levels
            </Label>
            <div className="space-y-2">
              {severityLevels.map((level) => (
                <div key={level.value} className="flex items-center gap-2">
                  <Checkbox
                    id={`severity-${level.value}`}
                    checked={filters.severities.includes(level.value as any)}
                    onCheckedChange={() => toggleSeverity(level.value as any)}
                    className="border-cyan-500/30"
                  />
                  <label
                    htmlFor={`severity-${level.value}`}
                    className={`text-sm cursor-pointer ${level.color}`}
                  >
                    {level.label}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};
