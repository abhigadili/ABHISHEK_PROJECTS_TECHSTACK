import React from 'react';
import { Globe, Calendar, Clock } from 'lucide-react';

interface ScheduleSummaryProps {
  timezone: string;
  startDate: Date | null;
  endDate: Date | null;
  enabledDaysCount: number;
}

export function ScheduleSummary({ timezone, startDate, endDate, enabledDaysCount }: ScheduleSummaryProps) {
  return (
    <div className="bg-primary-container p-6 rounded-xl">
      <h3 className="text-lg font-medium text-on-primary-container mb-4">Schedule Summary</h3>
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-primary" />
          <span className="text-on-primary-container">Timezone: {timezone}</span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          <span className="text-on-primary-container">
            Active from {startDate?.toLocaleDateString()} to {endDate?.toLocaleDateString()}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          <span className="text-on-primary-container">
            {enabledDaysCount} days enabled
          </span>
        </div>
      </div>
    </div>
  );
}