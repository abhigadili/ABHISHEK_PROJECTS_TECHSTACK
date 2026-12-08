import React, { useState } from 'react';
import { Card, Switch, TextField, Select, DateRangePicker, TimePicker, Tooltip } from '@lm-org/rds';
import {
  Globe,
  Calendar,
  Clock,
  ChevronDown,
  Settings,
  Info,
  Tag,
  Activity,
  DollarSign,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';

interface ScheduleProps {
  onScheduleChange: (schedule: any) => void;
}

const Schedule: React.FC<ScheduleProps> = ({ onScheduleChange }) => {
  const [showWeeklySchedule, setShowWeeklySchedule] = useState(false);
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false);
  const [weeklyScheduleEnabled, setWeeklyScheduleEnabled] = useState(false);
  const [showScheduleSummary, setShowScheduleSummary] = useState(true);
  const [schedule, setSchedule] = useState({
    timezone: 'Asia/Calcutta',
    dateRange: [new Date('2025-09-24'), new Date('2025-09-30')] as [Date | null, Date | null],
    coolOffPeriod: 30,
    weeklySchedule: {
      sunday: { enabled: true, startTime: '09:00', endTime: '17:00' },
      monday: { enabled: true, startTime: '09:00', endTime: '17:00' },
      tuesday: { enabled: true, startTime: '09:00', endTime: '17:00' },
      wednesday: { enabled: true, startTime: '09:00', endTime: '17:00' },
      thursday: { enabled: true, startTime: '09:00', endTime: '17:00' },
      friday: { enabled: true, startTime: '09:00', endTime: '17:00' },
      saturday: { enabled: true, startTime: '09:00', endTime: '17:00' }
    },
    limits: {
      perDayLimit: 0,
      perWeekLimit: 0,
      perOfferLimit: 0,
      totalRedemptions: 0,
      budgetCap: 0,
      currency: 'USD'
    }
  });

  const days = [
    { key: 'sunday', label: 'Sunday' },
    { key: 'monday', label: 'Monday' },
    { key: 'tuesday', label: 'Tuesday' },
    { key: 'wednesday', label: 'Wednesday' },
    { key: 'thursday', label: 'Thursday' },
    { key: 'friday', label: 'Friday' },
    { key: 'saturday', label: 'Saturday' }
  ];

  const updateSchedule = (updates: any) => {
    const newSchedule = { ...schedule, ...updates };
    setSchedule(newSchedule);
    onScheduleChange(newSchedule);
  };

  const updateWeeklySchedule = (day: string, updates: any) => {
    const newWeeklySchedule = {
      ...schedule.weeklySchedule,
      [day]: { ...schedule.weeklySchedule[day as keyof typeof schedule.weeklySchedule], ...updates }
    };
    updateSchedule({ weeklySchedule: newWeeklySchedule });
  };

  const updateLimits = (updates: any) => {
    const newLimits = { ...schedule.limits, ...updates };
    updateSchedule({ limits: newLimits });
  };

  const handleWeeklyScheduleToggle = (enabled: boolean) => {
    setWeeklyScheduleEnabled(enabled);
    if (enabled) {
      // Reset all days to enabled when turning on weekly schedule
      const resetWeeklySchedule = {
        sunday: { enabled: true, startTime: '09:00', endTime: '17:00' },
        monday: { enabled: true, startTime: '09:00', endTime: '17:00' },
        tuesday: { enabled: true, startTime: '09:00', endTime: '17:00' },
        wednesday: { enabled: true, startTime: '09:00', endTime: '17:00' },
        thursday: { enabled: true, startTime: '09:00', endTime: '17:00' },
        friday: { enabled: true, startTime: '09:00', endTime: '17:00' },
        saturday: { enabled: true, startTime: '09:00', endTime: '17:00' }
      };
      updateSchedule({ weeklySchedule: resetWeeklySchedule });
      // Auto-expand the accordion when enabling weekly schedule
      setShowWeeklySchedule(true);
    } else {
      // Disable all days when turning off weekly schedule
      const disabledWeeklySchedule = {
        sunday: { enabled: false, startTime: '09:00', endTime: '17:00' },
        monday: { enabled: false, startTime: '09:00', endTime: '17:00' },
        tuesday: { enabled: false, startTime: '09:00', endTime: '17:00' },
        wednesday: { enabled: false, startTime: '09:00', endTime: '17:00' },
        thursday: { enabled: false, startTime: '09:00', endTime: '17:00' },
        friday: { enabled: false, startTime: '09:00', endTime: '17:00' },
        saturday: { enabled: false, startTime: '09:00', endTime: '17:00' }
      };
      updateSchedule({ weeklySchedule: disabledWeeklySchedule });
      // Auto-collapse the accordion when disabling weekly schedule
      setShowWeeklySchedule(false);
    }
  };

  const getActiveDaysCount = () => {
    return Object.values(schedule.weeklySchedule).filter(day => day.enabled).length;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'numeric',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-[--md-sys-color-primary] flex items-center justify-center flex-shrink-0 mt-1">
            <Calendar className="w-5 h-5 text-[--md-sys-color-on-primary]" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-[--md-sys-color-on-surface]">Schedule Promotion</h2>
            <p className="text-sm text-[--md-sys-color-on-surface-variant]">
              Configure when and how your promotion will be active
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="flex gap-6">
        {/* Left Column - Main Content (75%) */}
        <div className="flex-1 space-y-6">

      {/* Basic Schedule Section */}
      <Card className="p-4 py-4">
        <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface] mb-4">
          Basic Schedule
        </h3>
        <div className="grid grid-cols-3 gap-4">
          {/* Timezone */}
          <div>
            <Select
              id="timezone"
              label="Timezone"
              value={schedule.timezone}
              onChange={(value) => updateSchedule({ timezone: value })}
              options={[
                { value: 'Asia/Calcutta', label: 'Asia/Calcutta' },
                { value: 'UTC-5', label: 'UTC-5 (Eastern Time)' },
                { value: 'UTC-6', label: 'UTC-6 (Central Time)' },
                { value: 'UTC-7', label: 'UTC-7 (Mountain Time)' },
                { value: 'UTC-8', label: 'UTC-8 (Pacific Time)' },
                { value: 'UTC+0', label: 'UTC+0 (GMT)' }
              ]}
            />
          </div>

          {/* Date Range */}
          <div>
            <DateRangePicker
              value={schedule.dateRange}
              onChange={(newValue) => {
                if (newValue && newValue[0] && newValue[1]) {
                  updateSchedule({ dateRange: newValue });
                }
              }}
              label="Select Start & End Date"
              helperText="Choose start and end dates for the promotion"
              className="w-full"
              slotProps={{
                popper: {
                  sx: {
                    zIndex: 10002
                  }
                }
              }}
            />
          </div>

          {/* Cool Off Period */}
          <div>
            <TextField
              id="cool-off-period"
              label="Cool Off Period"
              type="number"
              value={schedule.coolOffPeriod.toString()}
              onChange={(e) => updateSchedule({ coolOffPeriod: parseInt(e.target.value) || 0 })}
            />
          </div>
        </div>
      </Card>

      {/* Weekly Schedule Section */}
      <Card className="">
        <div className="flex items-center justify-between bg-[--md-sys-color-surface-container-low] p-4 py-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
            <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">Weekly Schedule</h3>
            <Info className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-[--md-sys-color-on-surface-variant]">
              {weeklyScheduleEnabled ? 'Enabled' : 'Disabled'}
            </span>
            <Switch
              checked={weeklyScheduleEnabled}
              onChange={handleWeeklyScheduleToggle}
            />
            <div className='w-4'>
              <div 
                className={`${weeklyScheduleEnabled ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                onClick={() => weeklyScheduleEnabled && setShowWeeklySchedule(!showWeeklySchedule)}
              >
                <ChevronDown className={`w-5 h-5 transition-transform ${
                  weeklyScheduleEnabled 
                    ? `text-[--md-sys-color-on-surface-variant] ${showWeeklySchedule ? 'rotate-180' : ''}` 
                    : 'text-[--md-sys-color-outline-variant] opacity-50'
                }`} />
              </div>
            </div>
          </div>
        </div>
        
        {weeklyScheduleEnabled && showWeeklySchedule && (
          <div className="mt-2 p-4">
            <h4 className="text-md font-medium text-[--md-sys-color-on-surface] mb-3">
              Set operating hours for each day
            </h4>
            
            <div className="space-y-3">
              {days.map((day) => {
                const daySchedule = schedule.weeklySchedule[day.key as keyof typeof schedule.weeklySchedule];
                return (
                  <div key={day.key} className="flex items-center gap-4 p-3 border border-[--md-sys-color-outline-variant] rounded-lg">
                    <Switch
                      checked={daySchedule.enabled}
                      onChange={(checked) => updateWeeklySchedule(day.key, { enabled: checked })}
                    />
                    <div className="flex-1">
                      <span className="text-sm font-medium text-[--md-sys-color-on-surface]">
                        {day.label}
                      </span>
                    </div>
                    {daySchedule.enabled && (
                      <div className="flex items-center gap-2">
                        <TimePicker
                          label="Start Time"
                          value={new Date(`2000-01-01T${daySchedule.startTime}`)}
                          onChange={(newValue) => {
                            if (newValue) {
                              const timeString = newValue.toTimeString().slice(0, 5);
                              updateWeeklySchedule(day.key, { startTime: timeString });
                            }
                          }}
                          className="w-36"
                          slotProps={{
                            popper: {
                              sx: {
                                zIndex: 10002
                              }
                            }
                          }}
                        />
                        <span className="text-sm text-[--md-sys-color-on-surface-variant] mt-4">to</span>
                        <TimePicker
                          label="End Time"
                          value={new Date(`2000-01-01T${daySchedule.endTime}`)}
                          onChange={(newValue) => {
                            if (newValue) {
                              const timeString = newValue.toTimeString().slice(0, 5);
                              updateWeeklySchedule(day.key, { endTime: timeString });
                            }
                          }}
                          className="w-36"
                          slotProps={{
                            popper: {
                              sx: {
                                zIndex: 10002
                              }
                            }
                          }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Card>

      {/* Advanced Options */}
      <Card className="">
        <div 
          className="flex items-center justify-between cursor-pointer bg-[--md-sys-color-surface-container-low] p-4 py-4"
          onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
        >
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
            <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">Advanced Options</h3>
            <Info className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
          </div>
          <ChevronDown className={`w-5 h-5 text-[--md-sys-color-on-surface-variant] transition-transform ${showAdvancedOptions ? 'rotate-180' : ''}`} />
        </div>
        
        {showAdvancedOptions && (
          <div className="mt-4 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-4">
              <Settings className="w-4 h-4 text-[--md-sys-color-primary]" />
              <h4 className="text-base font-semibold text-[--md-sys-color-on-surface]">
                Limits & Restrictions
              </h4>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Budget Cap */}
              <div className="space-y-2">
                <TextField
                  id="budget-cap"
                  label="Budget Cap"
                  type="number"
                  value={schedule.limits.budgetCap.toString()}
                  onChange={(e) => updateLimits({ budgetCap: parseInt(e.target.value) || 0 })}
                  className="w-full"
                  placeholder="0"
                  helperText="0 = No limit"
                  prefix={<DollarSign className="w-4 h-4 text-[--md-sys-color-primary]" />}
                />
              </div>

              {/* Total Redemptions */}
              <div className="space-y-2">
                
                <TextField
                  id="total-redemptions"
                  label="Total Redemptions"
                  type="number"
                  value={schedule.limits.totalRedemptions.toString()}
                  onChange={(e) => updateLimits({ totalRedemptions: parseInt(e.target.value) || 0 })}
                  className="w-full"
                  placeholder="0"
                  helperText="0 = No limit"
                  prefix={<Activity className="w-4 h-4 text-[--md-sys-color-error]" />}
                />
              </div>

              {/* Per Day Limit */}
              <div className="space-y-2">
                
                <TextField
                  id="per-day-limit"
                  label="Per Day Limit"
                  type="number"
                  value={schedule.limits.perDayLimit.toString()}
                  onChange={(e) => updateLimits({ perDayLimit: parseInt(e.target.value) || 0 })}
                  className="w-full"
                  placeholder="0"
                  helperText="0 = No limit"
                  prefix={<Calendar className="w-4 h-4 text-[--md-sys-color-primary]" />}
                />
              </div>

              {/* Per Week Limit */}
              <div className="space-y-2">
                <TextField
                  id="per-week-limit"
                  label="Per Week Limit"
                  type="number"
                  value={schedule.limits.perWeekLimit.toString()}
                  onChange={(e) => updateLimits({ perWeekLimit: parseInt(e.target.value) || 0 })}
                  className="w-full"
                  placeholder="0"
                  helperText="0 = No limit"
                  prefix={<Calendar className="w-4 h-4 text-[--md-sys-color-secondary]" />}
                />
              </div>

              {/* Per Offer Limit */}
              <div className="space-y-2">
                
                <TextField
                  id="per-offer-limit"
                  label="Per Offer Limit"
                  type="number"
                  value={schedule.limits.perOfferLimit.toString()}
                  onChange={(e) => updateLimits({ perOfferLimit: parseInt(e.target.value) || 0 })}
                  className="w-full"
                  placeholder="0"
                  helperText="0 = No limit"
                  prefix={<Tag className="w-4 h-4 text-[--md-sys-color-tertiary]" />}
                />
              </div>
            </div>

            {/* Simple Help Text */}
            <div className="mt-4 p-3 bg-[--md-sys-color-primary-container-low] rounded-lg">
              <div className="flex items-start gap-2">
                <Info className="w-4 h-4 text-[--md-sys-color-primary] flex-shrink-0 mt-0.5" />
                <p className="text-xs text-[--md-sys-color-on-primary-container]">
                  Set 0 for any limit to disable that restriction. Daily and weekly limits reset automatically.
                </p>
              </div>
            </div>
          </div>
        )}
      </Card>
        </div>

        {/* Right Column - Schedule Summary (Collapsible) */}
        <div className={`transition-all duration-300 ${showScheduleSummary ? 'w-2/6' : 'w-12'}`}>
          <Card className={`sticky top-6 ${showScheduleSummary ? 'p-4 h-fit' : 'p-2 h-full'}`}>
            {showScheduleSummary ? (
              <>
                {/* Header with Toggle Button */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[--md-sys-color-primary] flex items-center justify-center">
                      <Calendar className="w-4 h-4 text-[--md-sys-color-on-primary]" />
                    </div>
                    <h3 className="text-xl font-bold text-[--md-sys-color-on-primary-container]">
                      Schedule Summary
                    </h3>
                  </div>
                  <Tooltip title="Close Schedule Summary">
                    <button
                      onClick={() => setShowScheduleSummary(!showScheduleSummary)}
                      className="p-2 rounded-lg bg-[--md-sys-color-surface] hover:bg-[--md-sys-color-surface-container] transition-colors"
                    >
                      <ChevronRight className="w-4 h-4 text-[--md-sys-color-on-surface]" />
                    </button>
                  </Tooltip>
                </div>
              </>
            ) : (
              /* Collapsed State - Only Chevron Button at Top */
              <div className="flex items-start justify-center pt-3">
                <Tooltip title="Open Schedule Summary">
                  <button
                    onClick={() => setShowScheduleSummary(!showScheduleSummary)}
                    className="p-2 rounded-lg bg-[--md-sys-color-surface] hover:bg-[--md-sys-color-surface-container] transition-colors shadow-sm"
                  >
                    <ChevronLeft className="w-4 h-4 text-[--md-sys-color-on-surface]" />
                  </button>
                </Tooltip>
              </div>
            )}
            
            {showScheduleSummary && (
              <div className="space-y-4">
          {/* Timezone Info */}
          <div className="bg-[--md-sys-color-surface] rounded-lg p-3 border border-[--md-sys-color-outline-variant]">
            <div className="flex items-center gap-2 mb-2">
              <Globe className="w-4 h-4 text-[--md-sys-color-primary] flex-shrink-0" />
              <span className="text-xs font-semibold text-[--md-sys-color-on-surface]">Timezone</span>
            </div>
            <p className="text-sm font-medium text-[--md-sys-color-on-surface] break-all">
              {schedule.timezone}
            </p>
            <p className="text-xs text-[--md-sys-color-on-surface-variant] mt-1 leading-tight break-words">
              All times are based on this timezone
            </p>
          </div>

          {/* Date Range Info */}
          <div className="bg-[--md-sys-color-surface] rounded-lg p-3 border border-[--md-sys-color-outline-variant]">
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-4 h-4 text-[--md-sys-color-primary] flex-shrink-0" />
              <span className="text-xs font-semibold text-[--md-sys-color-on-surface]">Active Period</span>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-[--md-sys-color-on-surface] break-all leading-tight">
                <span className="font-medium">From:</span> {schedule.dateRange[0] ? formatDate(schedule.dateRange[0].toISOString().split('T')[0]) : 'Not set'}
              </p>
              <p className="text-xs text-[--md-sys-color-on-surface] break-all leading-tight">
                <span className="font-medium">To:</span> {schedule.dateRange[1] ? formatDate(schedule.dateRange[1].toISOString().split('T')[0]) : 'Not set'}
              </p>
            </div>
            <p className="text-xs text-[--md-sys-color-on-surface-variant] mt-2 leading-tight break-words">
              {schedule.dateRange[0] && schedule.dateRange[1] && 
               schedule.dateRange[0].toISOString().split('T')[0] === schedule.dateRange[1].toISOString().split('T')[0] 
               ? 'Single day promotion' : 'Multi-day promotion'}
            </p>
          </div>

          {/* Operating Days Info */}
          <div className="bg-[--md-sys-color-surface] rounded-lg p-3 border border-[--md-sys-color-outline-variant]">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-[--md-sys-color-primary] flex-shrink-0" />
              <span className="text-xs font-semibold text-[--md-sys-color-on-surface]">Operating Days</span>
            </div>
            {weeklyScheduleEnabled ? (
              <>
                <p className="text-lg font-bold text-[--md-sys-color-primary] mb-1">
                  {getActiveDaysCount()}
                </p>
                <p className="text-xs text-[--md-sys-color-on-surface-variant] leading-tight">
                  {getActiveDaysCount() === 7 ? 'All days enabled' : `${getActiveDaysCount()} of 7 days enabled`}
                </p>
                {getActiveDaysCount() > 0 && (
                  <div className="mt-2 pt-2 border-t border-[--md-sys-color-outline-variant]">
                    <p className="text-xs text-[--md-sys-color-on-surface-variant] mb-1">Operating Hours:</p>
                    <div className="space-y-1 overflow-y-auto">
                      {Object.entries(schedule.weeklySchedule)
                        .filter(([_, day]) => day.enabled)
                        .map(([dayKey, day]) => (
                          <p key={dayKey} className="text-xs text-[--md-sys-color-on-surface] break-all leading-tight">
                            {dayKey.charAt(0).toUpperCase() + dayKey.slice(1)}: {formatTime(day.startTime)} - {formatTime(day.endTime)}
                          </p>
                        ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <p className="text-lg font-bold text-[--md-sys-color-on-surface-variant] mb-1">
                  24/7
                </p>
                <p className="text-xs text-[--md-sys-color-on-surface-variant] leading-tight">
                  Weekly schedule disabled
                </p>
              </>
            )}
          </div>
          <div className="mt-4 p-3 bg-[--md-sys-color-surface-container-low] rounded-lg border border-[--md-sys-color-outline-variant]">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-full bg-[--md-sys-color-tertiary] flex items-center justify-center flex-shrink-0">
              <Clock className="w-3 h-3 text-[--md-sys-color-on-tertiary]" />
            </div>
            <p className="text-xs font-semibold text-[--md-sys-color-on-surface]">Cool Off Period</p>
          </div>
          <p className="text-sm font-bold text-[--md-sys-color-tertiary] mb-1">
            {schedule.coolOffPeriod} minutes
          </p>
          <p className="text-xs text-[--md-sys-color-on-surface-variant] leading-tight">
            Time between redemptions for the same user
          </p>
        </div>
        {showAdvancedOptions && (
          <div className="mt-4 p-3 bg-[--md-sys-color-surface-container-low] rounded-lg border border-[--md-sys-color-outline-variant]">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-6 h-6 rounded-full bg-[--md-sys-color-error] flex items-center justify-center flex-shrink-0">
                <Settings className="w-3 h-3 text-[--md-sys-color-on-error]" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[--md-sys-color-on-surface]">Active Limits</p>
                <p className="text-xs text-[--md-sys-color-on-surface-variant] leading-tight">
                  Redemption restrictions and budget controls
                </p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="text-center">
                <p className="text-sm font-bold text-[--md-sys-color-error]">{schedule.limits.perDayLimit}</p>
                <p className="text-xs text-[--md-sys-color-on-surface-variant] leading-tight">Per Day</p>
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-[--md-sys-color-error]">{schedule.limits.perWeekLimit}</p>
                <p className="text-xs text-[--md-sys-color-on-surface-variant] leading-tight">Per Week</p>
              </div>
              <div className="text-center">
                <p className="text-sm font-bold text-[--md-sys-color-error]">{schedule.limits.totalRedemptions}</p>
                <p className="text-xs text-[--md-sys-color-on-surface-variant] leading-tight">Total</p>
              </div>
            </div>
          </div>
        )}
        </div>
        
            )}

        {/* Cool Off Period */}


        {/* Limits Summary */}

          </Card>
        </div>
      </div>
    </div>
  );
};

export default Schedule;