import React, { useEffect, useState } from 'react';
import { TimezoneSelector } from './schedule/TimezoneSelector';
import { Clock, ChevronDown, Settings } from 'lucide-react';
import { DateSelector } from './schedule/DateSelector';
import { WeeklySchedule } from './schedule/WeeklySchedule';
import { LimitInput } from './schedule/LimitInput';
import { Availabity } from '../interfaces/CreateRule';

export interface DaySchedule {
  enabled: boolean;
  startTime: string;
  endTime: string;
  isEnabled?: boolean;
  startHours?: number;
  startMins?: number;
  endHours?: number;
  endMins?: number;
}

interface WeeklySchedule {
  [key: string]: DaySchedule;
}

interface WeeklyScheduleProps {
  isExpanded: boolean;
  onToggleExpand: () => void;
  weeklySchedule: {
    [key: string]: {
      enabled: boolean;
      startTime: string;
      endTime: string;
    };
  };
  onToggleDay: (day: string) => void;
  onUpdateDayTime: (day: string, type: 'startTime' | 'endTime', time: string) => void;
}

// Make sure this interface matches what's being passed to WeeklySchedule
export interface ScheduleData {
  startDate: Date | null;
  endDate: Date | null;
  timezone: string;
  weeklySchedule: Availabity;
  advancedOptions: {
    perDayLimit: string,
    perWeekLimit: string,
    perOfferLimit: string,
    countLimit: string,
    budget: string
  }
}


interface ScheduleProps {
  onScheduleComplete: (data: ScheduleData) => void;
  startDate: Date | null;
  endDate: Date | null;
  timezone: string;
  weeklySchedule: Availabity
}

export function Schedule({ 
  startDate,
  endDate,
  timezone,
  weeklySchedule,
  onScheduleComplete
 }: ScheduleProps) {
  // const [startDate, setStartDate] = useState<Date | null>(new Date());
  // const [endDate, setEndDate] = useState<Date | null>(new Date());
  // const [timezone, setTimezone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [coolOffPeriod, setCoolOffPeriod] = useState('30');
  const [isWeeklyScheduleExpanded, setIsWeeklyScheduleExpanded] = useState(false);
  const [isAdvancedOptionsExpanded, setIsAdvancedOptionsExpanded] = useState(false);
  // const [weeklySchedule, setWeeklySchedule] = useState<WeeklySchedule>({
  //   sunday: { enabled: true, startTime: new Date().setHours(9, 0), endTime: new Date().setHours(17, 0) },
  //   monday: { enabled: true, startTime: new Date().setHours(9, 0), endTime: new Date().setHours(17, 0) },
  //   tuesday: { enabled: true, startTime: new Date().setHours(9, 0), endTime: new Date().setHours(17, 0) },
  //   wednesday: { enabled: true, startTime: new Date().setHours(9, 0), endTime: new Date().setHours(17, 0) },
  //   thursday: { enabled: true, startTime: new Date().setHours(9, 0), endTime: new Date().setHours(17, 0) },
  //   friday: { enabled: true, startTime: new Date().setHours(9, 0), endTime: new Date().setHours(17, 0) },
  //   saturday: { enabled: true, startTime: new Date().setHours(9, 0), endTime: new Date().setHours(17, 0) }
  // });

  // Limits state
  const [perDayLimit, setPerDayLimit] = useState('100');
  const [perWeekLimit, setPerWeekLimit] = useState('500');
  const [perOfferLimit, setPerOfferLimit] = useState('1000');
  const [countLimit, setCountLimit] = useState('10000');
  const [budget, setBudget] = useState('5000');
  const [availableRedemptions, setAvailableRedemptions] = useState('10000');
  const [availableBudget, setAvailableBudget] = useState('5000');
  
  // Track if any limit values have been changed
  const [limitsModified, setLimitsModified] = useState(false);

  const toggleDaySchedule = (day: keyof Availabity) => {
    const updatedWeeklySchedule = {
      ...weeklySchedule,
      [day]: {
        ...weeklySchedule[day],
        enabled: !weeklySchedule[day].enabled
      }
    };
  
    // Use handleChange to update the parent component
    handleChange({ weeklySchedule: updatedWeeklySchedule });
  };

  const updateDayTime = (day: keyof Availabity, type: 'startTime' | 'endTime', time: string) => {
    const updatedWeeklySchedule = {
      ...weeklySchedule,
      [day]: {
        ...weeklySchedule[day],
        [type]: time
      }
    };
  
    // Use handleChange to update the parent component
    handleChange({ weeklySchedule: updatedWeeklySchedule });
  };

  const handleLimitChange = (setter: React.Dispatch<React.SetStateAction<string>>, value: string, type: keyof ScheduleData['advancedOptions']) => {
    setter(value);
    setLimitsModified(true);

    const updatedAdvancedOptions = {
      perDayLimit,
      perWeekLimit,
      perOfferLimit,
      countLimit,
      budget
    };  
    
    updatedAdvancedOptions[type] = value;
    
    onScheduleComplete({
      startDate,
      endDate,
      timezone,
      weeklySchedule,
      advancedOptions: updatedAdvancedOptions
    });
  };

  const enabledDaysCount = Object.values(weeklySchedule).filter(s => s.enabled).length;

  const handleChange = (newData: Partial<ScheduleData>) => {
    onScheduleComplete({
      startDate: newData.startDate || startDate,
      endDate: newData.endDate || endDate,
      timezone: newData.timezone || timezone,
      weeklySchedule: newData.weeklySchedule || weeklySchedule,
      advancedOptions: newData.advancedOptions || {
        perDayLimit: perDayLimit,
        perWeekLimit: perWeekLimit,
        perOfferLimit: perOfferLimit,
        countLimit: countLimit,
        budget: budget
      }
    });
  };

  useEffect(() => {
    const scheduleData: ScheduleData = {
      startDate,
      endDate,
      timezone,
      weeklySchedule,
      advancedOptions: {
        perDayLimit: perDayLimit,
        perWeekLimit: perWeekLimit,
        perOfferLimit: perOfferLimit,
        countLimit: countLimit,
        budget: budget
      }
    };
    onScheduleComplete(scheduleData);
  }, []);


  

  return (
    <div className="bg-white rounded-xl p-8 shadow-elevation-1">
      <h2 className="text-2xl font-semibold text-on-surface mb-6">Schedule Policy</h2>
      
      <div className="space-y-6">
        <h3 className="text-lg font-medium text-on-surface mb-4">Schedule</h3>

        {/* Date Range, Timezone, and Cool Off Period in a single row */}
        <div className="grid grid-cols-4 gap-4">
          <TimezoneSelector
            value={timezone}
            onChange={(newTimezone) => handleChange({ timezone: newTimezone })}
/>
          <DateSelector label="Start Date" selected={startDate} onChange={(date) => handleChange({ startDate: date })} />
          <DateSelector label="End Date" selected={endDate} onChange={(date) => handleChange({ endDate: date })} />
          <div>
            <label className="block text-sm font-medium text-on-surface mb-2">Cool Off Period</label>
            <div className="relative">
              <input
                type="number"
                value={coolOffPeriod}
                onChange={(e) => setCoolOffPeriod(e.target.value)}
                className="w-full rounded-lg border border-outline-variant bg-white py-2.5 px-4 focus:border-primary focus:ring-2 focus:ring-primary/20"
                min="0"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-on-surface-variant">
                minutes
              </span>
            </div>
          </div>
        </div>

        {/* Weekly Schedule */}
        <WeeklySchedule
          isExpanded={isWeeklyScheduleExpanded}
          onToggleExpand={() => setIsWeeklyScheduleExpanded(!isWeeklyScheduleExpanded)}
          weeklySchedule={weeklySchedule}
          onToggleDay={toggleDaySchedule}
          onUpdateDayTime={updateDayTime}
        />
        
        {/* Advanced Options (Limits) */}
        <div className="border border-outline-variant rounded-lg overflow-hidden bg-surface-container-lowest">
          <button
            onClick={() => setIsAdvancedOptionsExpanded(!isAdvancedOptionsExpanded)}
            className="w-full flex items-center justify-between p-4 hover:bg-surface-container-highest"
          >
            <div className="flex items-center gap-3">
              <Settings className="h-5 w-5 text-primary" />
              <span className="font-medium text-on-surface">Advanced Options</span>
            </div>
            <ChevronDown className={`h-5 w-5 text-on-surface-variant transition-transform ${
              isAdvancedOptionsExpanded ? 'rotate-180' : ''
            }`} />
          </button>

          {isAdvancedOptionsExpanded && (
            <div className="border-t border-outline-variant p-6 space-y-6 bg-surface-container-low">
              <h4 className="text-lg font-medium text-on-surface">Limits</h4>
              
              {/* Per Day, Per Week, Per Offer Limits in a single row */}
              <div className="grid grid-cols-3 gap-4">
                <LimitInput 
                  label="Per Day Limit" 
                  value={perDayLimit} 
                  onChange={(value) => handleLimitChange(setPerDayLimit, value, 'perDayLimit')} 
                />
                <LimitInput 
                  label="Per Week Limit" 
                  value={perWeekLimit} 
                  onChange={(value) => handleLimitChange(setPerWeekLimit, value, 'perWeekLimit')} 
                />
                <LimitInput 
                  label="Per Offer Limit" 
                  value={perOfferLimit} 
                  onChange={(value) => handleLimitChange(setPerOfferLimit, value, 'perOfferLimit')} 
                />
              </div>
              
              {/* Count Limit and Budget in a single row */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <LimitInput 
                    label="Count Limit" 
                    value={countLimit} 
                    onChange={(value) => handleLimitChange(setCountLimit, value, 'countLimit')} 
                  />
                  <p className="text-xs text-on-surface-variant mt-1">
                    Available Redemptions: {availableRedemptions}
                  </p>
                </div>
                <div>
                  <LimitInput 
                    label="Budget" 
                    value={budget} 
                    onChange={(value) => handleLimitChange(setBudget, value, 'budget')} 
                    prefix="$"
                  />
                  <p className="text-xs text-on-surface-variant mt-1">
                    Available Budget: ${availableBudget}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Combined Summary Card */}
        <div className="bg-primary-container p-6 rounded-xl">
          <h3 className="text-lg font-medium text-on-primary-container mb-4">Schedule Summary</h3>
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              <span className="text-on-primary-container">
                Timezone: {timezone}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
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
            
            {/* Only show limits in summary if they've been modified */}
            {limitsModified && (
              <>
                <div className="border-t border-primary/20 my-2 pt-2"></div>
                <div className="flex items-center gap-2">
                  <Settings className="h-5 w-5 text-primary" />
                  <span className="text-on-primary-container">
                    {perDayLimit} per day / {perWeekLimit} per week / {perOfferLimit} per offer
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Settings className="h-5 w-5 text-primary" />
                  <span className="text-on-primary-container">
                    Maximum {countLimit} redemptions with ${budget} budget cap
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}