import React, { useState, useEffect } from 'react';
import { Card, DateTimeRangePicker, DateTimePicker, Select } from '@lm-org/rds';
import {
  Calendar,
  Repeat,
  Zap,
  CheckCircle,
  CalendarDays,
  RefreshCw,
  Globe,
  Info,
  AlertCircle,
  RotateCcw,
  Calculator,
  Settings
} from 'lucide-react';

interface TheScheduleProps {}

const TheSchedule: React.FC<TheScheduleProps> = () => {
  const [scheduleType, setScheduleType] = useState<string | null>(null);
  const [dateTimeRange, setDateTimeRange] = useState<[Date | null, Date | null]>([null, null]);
  const [timezone, setTimezone] = useState<string>('UTC');
  const [recurrence, setRecurrence] = useState<string>('');
  const [isLoadingRightSection, setIsLoadingRightSection] = useState(false);

  // Simulate loading when scheduleType changes
  useEffect(() => {
    if (scheduleType) {
      setIsLoadingRightSection(true);
      const timer = setTimeout(() => {
        setIsLoadingRightSection(false);
      }, 800); // 800ms loading time

      return () => clearTimeout(timer);
    }
  }, [scheduleType]);

  // Reset functions for schedule configuration
  const resetScheduleType = () => {
    setScheduleType(null);
  };

  const resetScheduledConfiguration = () => {
    setDateTimeRange([null, null]);
    setTimezone('UTC');
  };

  const resetRecurringConfiguration = () => {
    setDateTimeRange([null, null]);
    setTimezone('UTC');
    setRecurrence('');
  };

  const resetDateTimeRange = () => {
    setDateTimeRange([null, null]);
  };

  const resetTimezone = () => {
    setTimezone('UTC');
  };

  const resetRecurrence = () => {
    setRecurrence('');
  };

  const scheduleTypes = [
    {
      id: 'immediate',
      title: 'Start Immediately',
      description: 'Launch the promotion right away and run until manually stopped',
      icon: <Zap className="w-6 h-6" />,
      tags: ['Instant', 'Manual Stop']
    },
    {
      id: 'scheduled',
      title: 'Scheduled Start',
      description: 'Set a specific start and end date/time for the promotion',
      icon: <Calendar className="w-6 h-6" />,
      tags: ['Date Range', 'Time Zone']
    },
    {
      id: 'recurring',
      title: 'Recurring Schedule',
      description: 'Set up repeating promotions with custom frequency',
      icon: <Repeat className="w-6 h-6" />,
      tags: ['Daily', 'Weekly', 'Monthly']
    }
  ];

  const timezones = [
    { value: 'UTC', label: 'UTC (Coordinated Universal Time)', icon: <Globe className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" /> },
    { value: 'EST', label: 'EST (Eastern Standard Time)', icon: <Globe className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" /> },
    { value: 'PST', label: 'PST (Pacific Standard Time)', icon: <Globe className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" /> },
    { value: 'CST', label: 'CST (Central Standard Time)', icon: <Globe className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" /> },
    { value: 'MST', label: 'MST (Mountain Standard Time)', icon: <Globe className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" /> },
    { value: 'GMT', label: 'GMT (Greenwich Mean Time)', icon: <Globe className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" /> },
    { value: 'CET', label: 'CET (Central European Time)', icon: <Globe className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" /> },
    { value: 'JST', label: 'JST (Japan Standard Time)' },
    { value: 'AEST', label: 'AEST (Australian Eastern Standard Time)', icon: <Globe className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" /> },
    { value: 'IST', label: 'IST (India Standard Time)' },
    { value: 'BRT', label: 'BRT (Brasília Time)', icon: <Globe className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" /> }
  ];

  const recurrenceOptions = [
    { id: 'daily', name: 'Daily', description: 'Every day at the same time' },
    { id: 'weekly', name: 'Weekly', description: 'Every week on the same day' },
    { id: 'monthly', name: 'Monthly', description: 'Every month on the same date' },
    { id: 'custom', name: 'Custom', description: 'Define custom recurrence pattern' }
  ];


  return (
    <div className="flex h-full">
      {/* Left Panel - Main Content */}
      <div className="flex-1 p-6 space-y-6">
        {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-10 h-10 rounded-full bg-[--md-sys-color-primary] flex items-center justify-center">
          <Calendar className="w-5 h-5 text-white" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-xl font-bold text-[--md-sys-color-on-surface]">Schedule</h1>
          <p className="text-sm text-[--md-sys-color-on-surface-variant]">
            Set the timing and duration of your promotion
          </p>
        </div>
      </div>

      {/* Schedule Type Selection */}
      <div className="space-y-4 w-full">
        <h2 className="text-lg text-[--md-sys-color-on-surface]">
          Schedule Type
        </h2>
        <div className="flex flex-wrap gap-4">
          {scheduleTypes.map((type) => (
            <Card
              key={type.id}
              className={`w-80 p-4 cursor-pointer transition-all duration-200 group ${
                scheduleType === type.id
                  ? '!border-1 !border-[--md-sys-color-primary] !bg-[--md-sys-color-surface] ring-1 ring-[--md-sys-color-primary] shadow-lg'
                  : 'border border-[--md-sys-color-outline-variant] hover:border-[--md-sys-color-primary] hover:shadow-md'
              }`}
              onClick={() => setScheduleType(type.id)}
            >
              <div className="flex flex-col gap-2 h-full">
                {/* Header with Icon, Title, and Selection Indicator */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-200 ${
                      scheduleType === type.id 
                        ? 'bg-[--md-sys-color-primary]' 
                        : 'bg-[--md-sys-color-primary-container] group-hover:bg-[--md-sys-color-primary]'
                    }`}>
                      <div className={`transition-colors duration-200 ${
                        scheduleType === type.id 
                          ? 'text-white' 
                          : 'text-[--md-sys-color-primary] group-hover:text-white'
                      }`}>
                        {type.icon}
                      </div>
                    </div>
                    <h4 className={`text-sm font-bold leading-tight ${
                      scheduleType === type.id 
                        ? 'text-[--md-sys-color-on-primary-container]' 
                        : 'text-[--md-sys-color-on-surface]'
                    }`}>
                      {type.title}
                    </h4>
                  </div>
                  {scheduleType === type.id && (
                    <div className="flex items-center gap-1 text-[--md-sys-color-on-primary-container]">
                      <div className="w-1.5 h-1.5 rounded-full bg-[--md-sys-color-primary]"></div>
                      <span className="text-xs font-medium">Selected</span>
                    </div>
                  )}
                </div>
                
                {/* Description */}
                <div className="flex-1">
                  <p className={`text-xs leading-relaxed mb-2 ${
                    scheduleType === type.id 
                      ? 'text-[--md-sys-color-on-primary-container]' 
                      : 'text-[--md-sys-color-on-surface-variant]'
                  }`}>
                    {type.description}
                  </p>
                  
                </div>

                {/* Tags - Compact with Icons - Aligned to bottom */}
                <div className="flex flex-wrap gap-1 mt-auto">
                  {type.tags.map((tag, index) => (
                    <div key={index} className={`inline-flex items-center gap-1 px-2 py-1 rounded-full border text-xs ${
                      index === 0 ? 'border-green-200 bg-green-50 text-green-700' : 'border-blue-200 bg-blue-50 text-blue-700'
                    }`}>
                      {type.id === 'immediate' ? <Zap className="w-3 h-3" /> :
                       type.id === 'scheduled' ? <Calendar className="w-3 h-3" /> :
                       <Repeat className="w-3 h-3" />}
                      <span>{tag}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Configuration Forms - Moved from Right Panel */}
      {scheduleType === 'scheduled' && (
        <div className="space-y-8 max-w-[400px]">
          {/* Reset Button */}
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
              Schedule Configuration
            </h3>
            <button
              onClick={resetScheduledConfiguration}
              className="flex items-center gap-2 px-3 py-1.5 text-sm text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] rounded-lg transition-colors duration-200"
              title="Reset schedule settings"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>

          {/* Timezone Selection */}
          <div className="space-y-2">
            <Select
              id="timezone-select-scheduled"
              label="Timezone"
              value={timezone}
              onChange={(value) => setTimezone(Array.isArray(value) ? value[0] : value)}
              options={timezones}
              placeholder="Select timezone"
              className="w-full"
            />
          </div>
          {/* Date and Time Range Configuration */}
          <div className="space-y-2">
            <DateTimeRangePicker
              value={dateTimeRange}
              onChange={(newValue) => {
                if (newValue && newValue[0] && newValue[1]) {
                  setDateTimeRange(newValue);
                }
              }}
              label="Select Start & End Date/Time"
              helperText="Choose start and end dates with times for the promotion"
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
        </div>
      )}

      {scheduleType === 'recurring' && (
        <div className="space-y-8 max-w-[400px]">
          {/* Reset Button */}
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
              Recurring Configuration
            </h3>
            <button
              onClick={resetRecurringConfiguration}
              className="flex items-center gap-2 px-3 py-1.5 text-sm text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] rounded-lg transition-colors duration-200"
              title="Reset recurring settings"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>

          {/* Timezone Selection */}
          <div className="space-y-2">
            <Select
              id="timezone-select-recurring"
              label="Timezone"
              value={timezone}
              onChange={(value) => setTimezone(Array.isArray(value) ? value[0] : value)}
              options={timezones}
              placeholder="Select timezone"
              className="w-full"
            />
          </div>

          {/* Start Date & Time Configuration */}
          <div className="space-y-2">
            <DateTimePicker
              value={dateTimeRange[0]}
              onChange={(newValue) => {
                if (newValue) {
                  setDateTimeRange([newValue, null]);
                }
              }}
              label="Select Start Date & Time"
              helperText="Choose the start date and time for recurring promotion"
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

          {/* Recurrence Pattern Selection */}
          <div className="space-y-2">
            <Select
              id="recurrence-pattern"
              label="Recurrence Pattern"
              value={recurrence}
              onChange={(value) => setRecurrence(Array.isArray(value) ? value[0] : value)}
              options={recurrenceOptions.map(option => ({
                value: option.id,
                label: option.name,
                icon: <RefreshCw className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
              }))}
              placeholder="Select recurrence pattern"
              className="w-full"
            />
          </div>
        </div>
      )}

      </div>

      {/* Right Panel - Configuration */}
      <div className="w-96 border-l border-[--md-sys-color-outline-variant] p-6 flex flex-col">
        {!scheduleType ? (
          <div className="flex-1 flex">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-[--md-sys-color-surface-container] rounded-full flex items-center justify-center mx-auto">
                <Calendar className="w-8 h-8 text-[--md-sys-color-on-surface-variant]" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface] mb-2">
                  Select Schedule Type
                </h3>
                <p className="text-sm text-[--md-sys-color-on-surface-variant] max-w-xs">
                  Choose a schedule type from the left panel to see configuration options and summary.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            {isLoadingRightSection ? (
            <div className="flex-1 space-y-6">
              {/* Skeleton Loading */}
              <div className="space-y-4">
                <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
                    <div className="h-4 bg-gray-200 rounded animate-pulse w-24"></div>
                  </div>
                  <div className="h-3 bg-gray-200 rounded animate-pulse w-full mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded animate-pulse w-3/4"></div>
                </div>
                <div className="space-y-3">
                  <div className="h-12 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 space-y-6">
            {/* Information Sections */}
            {scheduleType === 'immediate' && (
              <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <Zap className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-purple-800">Ready to Launch</h4>
                    <p className="text-xs text-purple-700">Immediate activation mode</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-xs text-purple-700 leading-relaxed">
                    This promotion will start immediately when you complete the setup and can be stopped manually at any time.
                  </p>
                  <div className="flex items-start gap-2 p-3 bg-purple-100 rounded-lg">
                    <Info className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
                    <div className="text-xs text-purple-700">
                      <strong>Note:</strong> The promotion will be active as soon as you finish the setup process. 
                      Make sure all your settings are correct before proceeding.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Summary Cards - Top of Right Section for Scheduled and Recurring */}
            {scheduleType === 'scheduled' && (
              <div className="p-4 rounded-lg border border-[--md-sys-color-primary] shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center">
                    <Calculator className="w-3 h-3 text-white" />
                  </div>
                  <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">Schedule Summary</h4>
                  <div className="ml-auto">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  {/* Schedule Type */}
                  <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center">
                        <Settings className="w-2 h-2 text-white" />
                      </div>
                      <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Schedule Type</span>
                    </div>
                    <span className="text-xs font-semibold text-[--md-sys-color-primary]">
                      {scheduleTypes.find(t => t.id === scheduleType)?.title || 'Not Selected'}
                    </span>
                  </div>

                  {/* Date Range */}
                  {dateTimeRange[0] && dateTimeRange[1] && (
                    <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                          <CalendarDays className="w-2 h-2 text-white" />
                        </div>
                        <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Date Range</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-semibold text-blue-600">
                          {dateTimeRange[0]?.toLocaleDateString()} - {dateTimeRange[1]?.toLocaleDateString()}
                        </span>
                        <CheckCircle className="w-3 h-3 text-green-500" />
                      </div>
                    </div>
                  )}

                  {/* Timezone */}
                  <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-purple-500 rounded-full flex items-center justify-center">
                        <Globe className="w-2 h-2 text-white" />
                      </div>
                      <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Timezone</span>
                    </div>
                    <span className="text-xs font-semibold text-purple-600">{timezone}</span>
                  </div>
                </div>
              </div>
            )}

            {scheduleType === 'recurring' && (
              <div className="p-4 rounded-lg border border-[--md-sys-color-primary] shadow-sm">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center">
                    <Calculator className="w-3 h-3 text-white" />
                  </div>
                  <h4 className="text-sm font-semibold text-[--md-sys-color-on-surface]">Recurring Summary</h4>
                  <div className="ml-auto">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  {/* Schedule Type */}
                  <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-[--md-sys-color-primary] rounded-full flex items-center justify-center">
                        <Settings className="w-2 h-2 text-white" />
                      </div>
                      <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Schedule Type</span>
                    </div>
                    <span className="text-xs font-semibold text-[--md-sys-color-primary]">
                      {scheduleTypes.find(t => t.id === scheduleType)?.title || 'Not Selected'}
                    </span>
                  </div>

                  {/* Start Date */}
                  {dateTimeRange[0] && (
                    <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-purple-500 rounded-full flex items-center justify-center">
                          <CalendarDays className="w-2 h-2 text-white" />
                        </div>
                        <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Start Date</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-semibold text-purple-600">
                          {dateTimeRange[0]?.toLocaleDateString()}
                        </span>
                        <CheckCircle className="w-3 h-3 text-green-500" />
                      </div>
                    </div>
                  )}

                  {/* Recurrence Pattern */}
                  {recurrence && (
                    <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 bg-orange-500 rounded-full flex items-center justify-center">
                          <Repeat className="w-2 h-2 text-white" />
                        </div>
                        <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Recurrence</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-semibold text-orange-600">
                          {recurrenceOptions.find(r => r.id === recurrence)?.name || recurrence}
                        </span>
                        <CheckCircle className="w-3 h-3 text-green-500" />
                      </div>
                    </div>
                  )}

                  {/* Timezone */}
                  <div className="flex items-center justify-between p-2 bg-white/50 rounded-md border border-[--md-sys-color-outline-variant]/30">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                        <Globe className="w-2 h-2 text-white" />
                      </div>
                      <span className="text-xs font-medium text-[--md-sys-color-on-surface]">Timezone</span>
                    </div>
                    <span className="text-xs font-semibold text-blue-600">{timezone}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Configuration Forms - Removed, moved to left panel */}
            {false && scheduleType === 'scheduled' && (
              <div className="space-y-8">
                {/* Reset Button */}
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
                    Schedule Configuration
                  </h3>
                  <button
                    onClick={resetScheduledConfiguration}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] rounded-lg transition-colors duration-200"
                    title="Reset schedule settings"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset
                  </button>
                </div>

                {/* Timezone Selection */}
                <div className="space-y-2">
                  <Select
                    id="timezone-select-scheduled"
                    label="Timezone"
                    value={timezone}
                    onChange={(value) => setTimezone(Array.isArray(value) ? value[0] : value)}
                    options={timezones}
                    placeholder="Select timezone"
                    className="w-full"
                  />
                </div>
                {/* Date and Time Range Configuration */}
                <div className="space-y-2">
                  <DateTimeRangePicker
                    value={dateTimeRange}
                    onChange={(newValue) => {
                      if (newValue && newValue[0] && newValue[1]) {
                        setDateTimeRange(newValue);
                      }
                    }}
                    label="Select Start & End Date/Time"
                    helperText="Choose start and end dates with times for the promotion"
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
              </div>
            )}

            {false && scheduleType === 'recurring' && (
              <div className="space-y-8 max-w-[400px]">
                {/* Reset Button */}
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-[--md-sys-color-on-surface]">
                    Recurring Configuration
                  </h3>
                  <button
                    onClick={resetRecurringConfiguration}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm text-[--md-sys-color-on-surface-variant] hover:text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] rounded-lg transition-colors duration-200"
                    title="Reset recurring settings"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset
                  </button>
                </div>

                {/* Timezone Selection */}
                <div className="space-y-2">
                  <Select
                    id="timezone-select-recurring"
                    label="Timezone"
                    value={timezone}
                    onChange={(value) => setTimezone(Array.isArray(value) ? value[0] : value)}
                    options={timezones}
                    placeholder="Select timezone"
                    className="!w-full"
                  />
                </div>

                {/* Start Date & Time Configuration */}
                <div className="space-y-2">
                  <DateTimePicker
                    value={dateTimeRange[0]}
                    onChange={(newValue) => {
                      if (newValue) {
                        setDateTimeRange([newValue, null]);
                      }
                    }}
                    label="Select Start Date & Time"
                    helperText="Choose the start date and time for recurring promotion"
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

                {/* Recurrence Pattern */}
                <div className="space-y-2">
                  <Select
                    id="recurrence-pattern"
                    label="Recurrence Pattern"
                    value={recurrence}
                    onChange={(value) => setRecurrence(Array.isArray(value) ? value[0] : value)}
                    options={recurrenceOptions.map(option => ({
                      value: option.id,
                      label: option.name,
                      icon: <RefreshCw className="w-4 h-4 text-[--md-sys-color-on-surface-variant]" />
                    }))}
                    placeholder="Select recurrence pattern"
                    className="w-full"
                  />
                </div>
              </div>
            )}
            </div>
          )}
        </div>
        )}
      </div>
    </div>
  );
};

export default TheSchedule;
