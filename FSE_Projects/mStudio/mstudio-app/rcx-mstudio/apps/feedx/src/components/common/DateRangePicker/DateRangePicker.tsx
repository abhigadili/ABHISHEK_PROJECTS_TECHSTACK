import React, { useState, useRef, useEffect } from 'react';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameDay,
  isSameMonth,
  parse,
  isValid,
  isBefore,
  isAfter,
} from 'date-fns';
import { Calendar } from 'lucide-react';

interface DateRangePickerProps {
  fromTime: Date | null;
  toTime: Date | null;
  onStartDateChange?: (date: Date | null) => void;
  onEndDateChange?: (date: Date | null) => void;
}

const DateRangePicker: React.FC<DateRangePickerProps> = ({
  fromTime,
  toTime,
  onStartDateChange,
  onEndDateChange,
}) => {
  const [startDate, setStartDate] = useState<Date | null>(fromTime);
  const [endDate, setEndDate] = useState<Date | null>(toTime);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [view, setView] = useState('days'); // 'days', 'months', 'years'
  const [yearRange, setYearRange] = useState<[number, number]>([2000, 2023]);
  const [isFocused, setIsFocused] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLDivElement>(null);
  const [hasStartDateError, setHasStartDateError] = useState(false);
  const [hasEndDateError, setHasEndDateError] = useState(false);

  // Generate year range based on current date
  useEffect(() => {
    const year = currentDate.getFullYear();
    const startYear = Math.floor(year / 24) * 24;
    setYearRange([startYear, startYear + 23]);
  }, [currentDate]);

  // Close calendar when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        calendarRef.current &&
        !calendarRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setIsCalendarOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Update input value when dates change
  useEffect(() => {
    if (startDate && endDate) {
      setInputValue(
        `${format(startDate, 'M/d/yyyy')} – ${format(endDate, 'M/d/yyyy')}`
      );
    } else if (startDate) {
      setInputValue(`${format(startDate, 'M/d/yyyy')} –`);
    } else {
      setInputValue('');
    }
  }, [startDate, endDate]);

  // Initialize from props
  useEffect(() => {
    if (fromTime !== undefined) setStartDate(fromTime);
    if (toTime !== undefined) setEndDate(toTime);
  }, [fromTime, toTime]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);

    // Try to parse dates from the input
    if (value.includes('–')) {
      const [startStr, endStr] = value.split('–').map(d => d.trim());
      try {
        const parsedStart = parse(startStr, 'M/d/yyyy', new Date());
        if (isValid(parsedStart)) {
          setStartDate(parsedStart);
          handleStartDateChangeInternal(parsedStart);
          setCurrentDate(parsedStart);
          setHasStartDateError(false);

          if (endStr) {
            const parsedEnd = parse(endStr, 'M/d/yyyy', new Date());
            if (isValid(parsedEnd) && !isBefore(parsedEnd, parsedStart)) {
              setEndDate(parsedEnd);
              handleEndDateChangeInternal(parsedEnd);
              setHasEndDateError(false);
            } else {
              setHasEndDateError(true);
            }
          }
        } else {
          setHasStartDateError(true);
        }
      } catch (error) {
        // Invalid date format
        setHasStartDateError(true);
      }
    }
  };

  const handleStartDateChangeInternal = (date: Date | null) => {
    // Create a datetime at the beginning of the selected day
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      if (onStartDateChange) {
        onStartDateChange(startOfDay);
      }
    } else {
      if (onStartDateChange) {
        onStartDateChange(null);
      }
    }
  };

  const handleEndDateChangeInternal = (date: Date | null) => {
    // Create a datetime at the end of the selected day
    if (date) {
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      if (onEndDateChange) {
        onEndDateChange(endOfDay);
      }
    } else {
      if (onEndDateChange) {
        onEndDateChange(null);
      }
    }
  };

  const toggleCalendar = () => {
    setIsCalendarOpen(!isCalendarOpen);
    if (!isCalendarOpen) {
      setView('days');
    }
  };

  const handleDateClick = (day: Date) => {
    if (!startDate || (startDate && endDate)) {
      setStartDate(day);
      handleStartDateChangeInternal(day);
      setEndDate(null);
      handleEndDateChangeInternal(null);
    } else if (isBefore(day, startDate)) {
      setStartDate(day);
      handleStartDateChangeInternal(day);
      setEndDate(null);
      handleEndDateChangeInternal(null);
    } else {
      setEndDate(day);
      handleEndDateChangeInternal(day);
    }
  };

  const handleMonthChange = (direction: 'prev' | 'next') => {
    if (direction === 'next') {
      setCurrentDate(addMonths(currentDate, 1));
    } else {
      setCurrentDate(subMonths(currentDate, 1));
    }
  };

  const handleMonthSelect = (month: number) => {
    const newDate = new Date(currentDate.getFullYear(), month, 1);
    setCurrentDate(newDate);
    setView('days');
  };

  const handleYearSelect = (year: number) => {
    const newDate = new Date(year, currentDate.getMonth(), 1);
    setCurrentDate(newDate);
    setView('months');
  };

  const switchToYearView = () => {
    setView('years');
  };

  const switchToMonthView = () => {
    setView('months');
  };

  const handleYearRangeChange = (direction: 'prev' | 'next') => {
    if (direction === 'next') {
      const [startYear] = yearRange;
      setYearRange([startYear + 24, startYear + 47]);
    } else {
      const [startYear] = yearRange;
      setYearRange([startYear - 24, startYear - 1]);
    }
  };

  const resetDates = () => {
    setStartDate(null);
    setEndDate(null);
    handleStartDateChangeInternal(null);
    handleEndDateChangeInternal(null);
    setInputValue('');
  };

  // Generate calendar days for the current month view
  const renderCalendarDays = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startWeek = startOfWeek(monthStart);
    const endWeek = endOfWeek(monthEnd);
    const dateFormat = 'd';
    const rows = [];
    let days = [];
    let day = startWeek;
    let formattedDate = '';

    // Add days of week header
    const daysOfWeek = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const daysHeader = daysOfWeek.map((dayName, i) => (
      <div
        key={`header-${i}`}
        className="w-9 h-9 flex items-center justify-center text-gray-500 font-medium"
      >
        {dayName}
      </div>
    ));

    rows.push(
      <div className="grid grid-cols-7 mb-1 border-b pb-2" key="header">
        {daysHeader}
      </div>
    );

    // Add days
    while (day <= endWeek) {
      for (let i = 0; i < 7; i++) {
        formattedDate = format(day, dateFormat);
        const cloneDay = new Date(day);
        const isToday = isSameDay(day, new Date());
        const isSelected =
          (startDate && isSameDay(day, startDate)) ||
          (endDate && isSameDay(day, endDate));
        const isInRange =
          startDate &&
          endDate &&
          isAfter(day, startDate) &&
          isBefore(day, endDate);
        const isCurrentMonth = isSameMonth(day, monthStart);

        days.push(
          <div
            key={day.toString()}
            onClick={() => isCurrentMonth && handleDateClick(cloneDay)}
            className={`w-9 h-9 flex items-center justify-center rounded-full 
              ${
                !isCurrentMonth
                  ? 'text-gray-300 cursor-default'
                  : 'hover:bg-blue-100 cursor-pointer'
              } 
              ${isSelected ? 'bg-blue-700 text-white hover:bg-blue-800' : ''} 
              ${isInRange ? 'bg-blue-100' : ''}
              ${isToday && !isSelected ? 'border border-gray-400' : ''}
            `}
          >
            {formattedDate}
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="grid grid-cols-7 mb-1" key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }
    return <div className="p-4">{rows}</div>;
  };

  // Generate month selection view
  const renderMonthsView = () => {
    const months = [
      'JAN',
      'FEB',
      'MAR',
      'APR',
      'MAY',
      'JUN',
      'JUL',
      'AUG',
      'SEP',
      'OCT',
      'NOV',
      'DEC',
    ];
    return (
      <div className="p-4">
        <div className="grid gap-2">
          {months.map((month, i) => {
            const isCurrentMonth = currentDate.getMonth() === i;
            return (
              <div
                key={month}
                onClick={() => handleMonthSelect(i)}
                className={`p-3 flex items-center justify-center cursor-pointer rounded-full
                  ${
                    isCurrentMonth
                      ? 'bg-blue-700 text-white'
                      : 'hover:bg-gray-100'
                  }`}
              >
                {month}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Generate year selection view
  const renderYearsView = () => {
    const [startYear, endYear] = yearRange;
    const years = Array.from({ length: 24 }, (_, i) => startYear + i);
    return (
      <div className="p-4">
        <div className="grid grid-cols-4 gap-2">
          {years.map(year => {
            const isCurrentYear = currentDate.getFullYear() === year;
            return (
              <div
                key={year}
                onClick={() => handleYearSelect(year)}
                className={`p-3 flex items-center justify-center cursor-pointer rounded-full
                  ${
                    isCurrentYear
                      ? 'bg-blue-700 text-white'
                      : 'hover:bg-gray-100'
                  }`}
              >
                {year}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="relative w-full text-sm">
      <div
        className={`relative flex items-center border ${
          isFocused || isCalendarOpen ? 'border-gray-400' : 'border-gray-300'
        } rounded-md px-1 py-[2px] ${isFocused ? 'ring-1 ring-blue-500' : ''}`}
        ref={inputRef}
      >
        <span className="absolute text-xs text-gray-500 bg-[--md-sys-color-surface-container-lowest] px-1 -top-2 left-2">
          Enter a date range
        </span>
        <input
          type="text"
          placeholder={isFocused ? '' : 'Enter a date range'}
          className="date-range-picker flex-1 outline-none text-black border-none text-sm py-2 px-3"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
        <Calendar
          size={20}
          className="text-gray-500 ml-2 mr-2 cursor-pointer"
          onClick={toggleCalendar}
        />
      </div>

      {/* Error messages */}
      {hasStartDateError && (
        <div className="text-red-500 text-xs mt-1">Invalid start date</div>
      )}
      {hasEndDateError && (
        <div className="text-red-500 text-xs mt-1">Invalid end date</div>
      )}

      {isCalendarOpen && (
        <div
          className="absolute mt-1 bg-[--md-sys-color-surface] border border-gray-200 rounded-md shadow-lg z-10 w-full text-sm"
          ref={calendarRef}
        >
          <div className="px-4 py-3 border-b flex items-center justify-between">
            {view === 'days' && (
              <button
                onClick={switchToMonthView}
                className="font-medium text-gray-800 hover:bg-gray-100 px-2 py-1 rounded flex items-center"
              >
                {format(currentDate, 'MMMM yyyy').toUpperCase()}
                <svg
                  className="w-4 h-4 ml-1"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 011.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  ></path>
                </svg>
              </button>
            )}
            {view === 'months' && (
              <button
                onClick={switchToYearView}
                className="font-medium text-gray-800 hover:bg-gray-100 px-2 py-1 rounded flex items-center"
              >
                {currentDate.getFullYear()}
                <svg
                  className="w-4 h-4 ml-1"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 011.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  ></path>
                </svg>
              </button>
            )}
            {view === 'years' && (
              <span className="font-medium text-gray-800">
                {`${yearRange[0]} – ${yearRange[1]}`}
              </span>
            )}
            <div className="flex">
              <button
                onClick={() =>
                  view === 'years'
                    ? handleYearRangeChange('prev')
                    : handleMonthChange('prev')
                }
                className="p-1 rounded-full hover:bg-gray-100 mr-1"
              >
                <svg
                  className="w-5 h-5 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15 19l-7-7 7-7"
                  ></path>
                </svg>
              </button>
              <button
                onClick={() =>
                  view === 'years'
                    ? handleYearRangeChange('next')
                    : handleMonthChange('next')
                }
                className="p-1 rounded-full hover:bg-gray-100"
              >
                <svg
                  className="w-5 h-5 text-gray-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 5l7 7-7 7"
                  ></path>
                </svg>
              </button>
            </div>
          </div>
          <div>
            {view === 'days' && renderCalendarDays()}
            {view === 'months' && renderMonthsView()}
            {view === 'years' && renderYearsView()}
          </div>
          <div className="p-3 border-t flex justify-between">
            <button
              className="text-blue-500 text-sm px-3 py-1 hover:bg-blue-50 rounded"
              onClick={resetDates}
            >
              Clear
            </button>
            <button
              className="bg-blue-500 text-white text-sm px-3 py-1 rounded hover:bg-blue-600"
              onClick={() => setIsCalendarOpen(false)}
            >
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DateRangePicker;
