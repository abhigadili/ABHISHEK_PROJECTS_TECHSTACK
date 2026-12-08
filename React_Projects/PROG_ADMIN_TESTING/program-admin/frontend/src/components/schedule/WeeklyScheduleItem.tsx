import React from 'react';
import { Clock } from 'lucide-react';
import DatePicker from 'react-datepicker';
import { Availabity } from '../../interfaces/CreateRule';

interface WeeklyScheduleItemProps {
  day: keyof Availabity;
  schedule: {
    enabled: boolean;
    startTime: string;
    endTime: string;
  };
  onToggle: (day: keyof Availabity) => void;
  onTimeChange: (day: keyof Availabity, type: 'startTime' | 'endTime', time: string) => void;
}

export function WeeklyScheduleItem({ day, schedule, onToggle, onTimeChange }: WeeklyScheduleItemProps) {
  const handleTimeChange = (type: 'startTime' | 'endTime', date: Date | null) => {
    if (date) {
      // Convert Date to HH:mm format
      const timeString = date.toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit'
      });
      onTimeChange(day, type, timeString);
    }
  };

  // Convert string time to Date object for DatePicker
  const getDateFromTimeString = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    const date = new Date();
    date.setHours(parseInt(hours, 10));
    date.setMinutes(parseInt(minutes, 10));
    return date;
  };

  return (
    <div className="flex items-center gap-4 p-4 rounded-lg bg-white border border-outline-variant">
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-4">
          <label className="relative inline-flex items-center cursor-pointer mr-4">
            <input
              type="checkbox"
              checked={schedule.enabled}
              onChange={() => onToggle(day)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
          </label>
          
          <span className="text-sm font-medium text-on-surface capitalize w-24">{day}</span>
          
          <div className="flex items-center gap-4">
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
              <DatePicker
                selected={getDateFromTimeString(schedule.startTime)}
                onChange={date => handleTimeChange('startTime', date)}
                showTimeSelect
                showTimeSelectOnly
                timeIntervals={30}
                timeCaption="Time"
                dateFormat="h:mm aa"
                className="w-[120px] rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                disabled={!schedule.enabled}
              />
            </div>
            <span className="text-on-surface-variant">to</span>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
              <DatePicker
                selected={getDateFromTimeString(schedule.endTime)}
                onChange={date => handleTimeChange('endTime', date)}
                showTimeSelect
                showTimeSelectOnly
                timeIntervals={30}
                timeCaption="Time"
                dateFormat="h:mm aa"
                className="w-[120px] rounded-lg border border-outline-variant bg-white py-2.5 pl-10 pr-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                disabled={!schedule.enabled}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}