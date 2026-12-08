import React from 'react';
import { Calendar, ChevronDown } from 'lucide-react';

interface AggregatesConfigProps {
  isEnabled: boolean;
  selectedAggregates: string[];
  onToggle: () => void;
  onAggregateToggle: (aggregateId: string) => void;
}

const aggregateOptions = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'quarterly', label: 'Quarterly' },
  { id: 'half-yearly', label: 'Half Yearly' },
  { id: 'yearly', label: 'Yearly' }
];

export function AggregatesConfig({
  isEnabled,
  selectedAggregates,
  onToggle,
  onAggregateToggle
}: AggregatesConfigProps) {
  return (
    <div className={`rounded-lg border transition-all overflow-hidden ${
      isEnabled
        ? 'border-primary bg-primary/5'
        : 'border-outline-variant'
    }`}>
      <button
        onClick={onToggle}
        className="flex w-full items-center gap-3 p-3 cursor-pointer"
      >
        <Calendar className="h-5 w-5" />
        <span className="text-sm font-medium">Aggregates</span>
        <div className={`ml-auto h-4 w-8 rounded-full transition-colors ${
          isEnabled ? 'bg-primary' : 'bg-surface-container-highest'
        }`}>
          <div className={`h-4 w-4 transform rounded-full bg-white transition-transform ${
            isEnabled ? 'translate-x-4' : 'translate-x-0'
          }`} />
        </div>
      </button>
      
      {isEnabled && (
        <div className="border-t border-outline-variant p-3 bg-white">
          <div className="space-y-2">
            {aggregateOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => onAggregateToggle(option.id)}
                className={`flex items-center justify-between w-full p-3 rounded-lg border transition-all ${
                  selectedAggregates.includes(option.id)
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-outline-variant hover:bg-surface-container-highest text-on-surface'
                }`}
              >
                <span className="text-sm font-medium">{option.label}</span>
                {selectedAggregates.includes(option.id) && (
                  <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-white"></div>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}