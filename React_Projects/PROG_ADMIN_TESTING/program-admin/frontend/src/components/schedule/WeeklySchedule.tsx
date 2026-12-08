import React from 'react';
import { Clock, ChevronDown } from 'lucide-react';
import { WeeklyScheduleItem } from './WeeklyScheduleItem';
import { Availabity } from '../../interfaces/CreateRule';

interface WeeklyScheduleProps {
  isExpanded: boolean;
  onToggleExpand: () => void;
  weeklySchedule: Availabity;
  onToggleDay: (day: keyof Availabity) => void;
  onUpdateDayTime: (day: keyof Availabity, type: 'startTime' | 'endTime', time: string) => void;
}

export function WeeklySchedule({ 
  isExpanded, 
  onToggleExpand, 
  weeklySchedule, 
  onToggleDay, 
  onUpdateDayTime 
}: WeeklyScheduleProps) {
  return (
    <div className="border border-outline-variant rounded-lg overflow-hidden bg-surface-container-lowest">
      <button
        onClick={onToggleExpand}
        className="w-full flex items-center justify-between p-4 hover:bg-surface-container-highest"
      >
        <div className="flex items-center gap-3">
          <Clock className="h-5 w-5 text-primary" />
          <span className="font-medium text-on-surface">Weekly Schedule</span>
        </div>
        <ChevronDown className={`h-5 w-5 text-on-surface-variant transition-transform ${
          isExpanded ? 'rotate-180' : ''
        }`} />
      </button>

      {isExpanded && (
        <div className="border-t border-outline-variant p-6 space-y-4 bg-surface-container-low">
          <div className="mt-6 mb-2">
            <h3 className="text-lg font-medium text-on-surface">Daily Time Ranges</h3>
            <p className="text-sm text-on-surface-variant">Set operating hours for each day</p>
          </div>
          
          {Object.entries(weeklySchedule).map(([day, schedule]) => (
            <WeeklyScheduleItem
              key={`time-range-${day}`}
              day={day as keyof Availabity}
              schedule={schedule}
              onToggle={onToggleDay}
              onTimeChange={onUpdateDayTime}
            />
          ))}
        </div>
      )}
    </div>
  );
}