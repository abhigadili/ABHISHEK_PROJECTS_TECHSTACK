import React, { useState, useMemo } from 'react';
import { LocalizationProvider, DatePicker as MuiDatePicker, DateTimePicker as MuiDateTimePicker, StaticDatePicker as MuiStaticDatePicker, TimePicker as MuiTimePicker, DateRangePicker as MuiDateRangePicker, DateTimeRangePicker as MuiDateTimeRangePicker } from '@mui/x-date-pickers-pro';
import { AdapterDayjs } from '@mui/x-date-pickers-pro/AdapterDayjs';
import { styled } from '@mui/material/styles';
import { Box, Chip, Button, ToggleButton, ToggleButtonGroup, Typography, Paper, Divider, IconButton, Tooltip, GlobalStyles } from '@mui/material';
import { CalendarToday, AccessTime, DateRange, CalendarMonth, Schedule, Info, Check, X, Today, Clear, ChevronLeft, ChevronRight } from '@mui/icons-material';
import dayjs, { Dayjs } from 'dayjs';
import { cn } from '../../../utils/cn';
import { FormLabel } from '../FormLabel';
import { Button as CustomButton } from '../Button';

// Size classes definition
const sizeClasses = {
  small: 'h-10 text-xs px-4',
  medium: 'h-11 text-base px-3',
  large: 'h-14 text-lg px-4',
};

// Styled components for consistent M3 styling
const StyledDatePicker = styled(MuiDatePicker)<{ size?: 'small' | 'medium' | 'large' }>(({ size }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: '0.5rem',
    backgroundColor: 'var(--md-sys-color-surface-container)',
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--md-sys-color-outline)',
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--md-sys-color-primary)',
      borderWidth: 2,
    },
    '&.Mui-error .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--md-sys-color-error)',
    },
  },
  '& .MuiInputBase-input': {
    padding: '0.5rem 1rem',
    fontSize: size === 'small' ? '0.875rem' : 'rem',
    verticalAlign: 'middle',
  },
  '& .MuiInputAdornment-root': {
    color: 'var(--md-sys-color-on-surface-variant)',
  },
}));

const StyledDateTimePicker = styled(MuiDateTimePicker)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: '0.5rem',
    backgroundColor: 'var(--md-sys-color-surface-container)',
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--md-sys-color-outline)',
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--md-sys-color-primary)',
      borderWidth: 2,
    },
    '&.Mui-error .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--md-sys-color-error)',
    },
  },
  '& .MuiInputBase-input': {
    padding: '0.75rem 1rem',
    fontSize: '1rem',
    lineHeight: 1.5,
  },
  '& .MuiInputAdornment-root': {
    color: 'var(--md-sys-color-on-surface-variant)',
  },
}));

const StyledDateRangePicker = styled(MuiDateRangePicker)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: '0.5rem',
    backgroundColor: 'var(--md-sys-color-surface-container)',
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--md-sys-color-outline)',
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--md-sys-color-primary)',
      borderWidth: 2,
    },
    '&.Mui-error .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--md-sys-color-error)',
    },
  },
  '& .MuiInputBase-input': {
    padding: '0.75rem 1rem',
    fontSize: '1rem',
    lineHeight: 1.5,
  },
  '& .MuiInputAdornment-root': {
    color: 'var(--md-sys-color-on-surface-variant)',
  },
}));

const StyledDateTimeRangePicker = styled(MuiDateTimeRangePicker)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: '0.5rem',
    backgroundColor: 'var(--md-sys-color-surface-container)',
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--md-sys-color-outline)',
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--md-sys-color-primary)',
      borderWidth: 2,
    },
    '&.Mui-error .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--md-sys-color-error)',
    },
  },
  '& .MuiInputBase-input': {
    padding: '0.75rem 1rem',
    fontSize: '1rem',
    lineHeight: 1.5,
  },
  '& .MuiInputAdornment-root': {
    color: 'var(--md-sys-color-on-surface-variant)',
  },
}));

const StyledTimePicker = styled(MuiTimePicker)({
  '& .MuiOutlinedInput-root': {
    borderRadius: '0.5rem',
    backgroundColor: 'var(--md-sys-color-surface-container)',
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--md-sys-color-outline)',
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--md-sys-color-primary)',
      borderWidth: 2,
    },
    '&.Mui-error .MuiOutlinedInput-notchedOutline': {
      borderColor: 'var(--md-sys-color-error)',
    },
  },
  '& .MuiInputBase-input': {
    padding: '1rem 1.25rem',
    fontSize: '1.125rem',
  },
  '& .MuiInputAdornment-root': {
    color: 'var(--md-sys-color-on-surface-variant)',
  },
});

// Styled components for consistent M3 styling
const StyledStaticDatePicker = styled(MuiStaticDatePicker)({
  '& .MuiPickersDay-root': {
    borderRadius: '8px',
    margin: '2px',
    fontSize: '14px',
    fontWeight: 500,
    '&:hover': {
      backgroundColor: 'var(--md-sys-color-primary-container)',
      color: 'var(--md-sys-color-on-primary-container)',
    },
    '&.Mui-selected': {
      backgroundColor: 'var(--md-sys-color-primary)',
      color: 'var(--md-sys-color-on-primary)',
    },
    '&.MuiPickersDay-today': {
      border: '2px solid var(--md-sys-color-primary)',
      fontWeight: 600,
    },
  },
});

// Enhanced Styled Components
const EnhancedDatePickerWrapper = styled(Box)(({ theme }) => ({
  '& .MuiDatePicker-root': {
    '& .MuiPickersLayout-root': {
      backgroundColor: 'var(--md-sys-color-surface)',
      borderRadius: '16px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
      border: '1px solid var(--md-sys-color-outline-variant)',
      overflow: 'hidden',
    },
    '& .MuiPickersLayout-contentWrapper': {
      padding: '16px',
    },
    '& .MuiDayCalendar-root': {
      '& .MuiPickersDay-root': {
        borderRadius: '8px',
        margin: '2px',
        fontSize: '14px',
        fontWeight: 500,
        '&:hover': {
          backgroundColor: 'var(--md-sys-color-primary-container)',
          color: 'var(--md-sys-color-on-primary-container)',
        },
        '&.Mui-selected': {
          backgroundColor: 'var(--md-sys-color-primary)',
          color: 'var(--md-sys-color-on-primary)',
          '&:hover': {
            backgroundColor: 'var(--md-sys-color-primary)',
          },
        },
        '&.MuiPickersDay-today': {
          border: '2px solid var(--md-sys-color-primary)',
          fontWeight: 600,
        },
        '&.MuiPickersDay-outsideMonth': {
          color: 'var(--md-sys-color-on-surface-variant)',
        },
      },
      '& .MuiPickersCalendarHeader-root': {
        padding: '8px 16px',
        '& .MuiPickersCalendarHeader-label': {
          fontSize: '16px',
          fontWeight: 600,
          color: 'var(--md-sys-color-on-surface)',
        },
      },
    },
  },
}));

const EnhancedTimePickerWrapper = styled(Box)(({ theme }) => ({
  '& .MuiTimePicker-root': {
    '& .MuiPickersLayout-root': {
      backgroundColor: 'var(--md-sys-color-surface)',
      borderRadius: '16px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
      border: '1px solid var(--md-sys-color-outline-variant)',
      overflow: 'hidden',
    },
    '& .MuiPickersLayout-contentWrapper': {
      padding: '16px',
    },
    '& .MuiClock-root': {
      '& .MuiClockNumber-root': {
        fontSize: '14px',
        fontWeight: 500,
        '&:hover': {
          backgroundColor: 'var(--md-sys-color-primary-container)',
          color: 'var(--md-sys-color-on-primary-container)',
        },
      },
      '& .MuiClockPointer-root': {
        backgroundColor: 'var(--md-sys-color-primary)',
      },
    },
  },
}));

const EnhancedDateRangePickerWrapper = styled(Box)(({ theme }) => ({
  '& .MuiDateRangePickerDay-root': {
    '&.MuiDateRangePickerDay-rangeIntervalDay': {
      backgroundColor: 'var(--md-sys-color-primary-container)',
      color: 'var(--md-sys-color-on-primary-container)',
    },
    '&.MuiDateRangePickerDay-rangeIntervalDayStart': {
      backgroundColor: 'var(--md-sys-color-primary)',
      color: 'var(--md-sys-color-on-primary)',
    },
    '&.MuiDateRangePickerDay-rangeIntervalDayEnd': {
      backgroundColor: 'var(--md-sys-color-primary)',
      color: 'var(--md-sys-color-on-primary)',
    },
  },
}));

// Create a new QuickFiltersSidebar component for date range pickers
const QuickFiltersSidebar: React.FC<{
  onSelect: (date: Dayjs) => void;
}> = ({ onSelect }) => {
  const rangeChips = [
    { label: 'Last 7 days', value: [dayjs().subtract(7, 'day'), dayjs()] },
    { label: 'Last 30 days', value: [dayjs().subtract(30, 'day'), dayjs()] },
    { label: 'This Month', value: [dayjs().startOf('month'), dayjs().endOf('month')] },
    { label: 'Last Month', value: [dayjs().subtract(1, 'month').startOf('month'), dayjs().subtract(1, 'month').endOf('month')] },
    { label: 'This Quarter', value: [dayjs().startOf('month').subtract(dayjs().month() % 3, 'month'), dayjs().endOf('month').add(2 - (dayjs().month() % 3), 'month')] },
    { label: 'Last 45 Days', value: [dayjs().subtract(45, 'day'), dayjs()] },
  ];

  return (
    <Box sx={{ 
      width: 240, 
      p: 2, 
      borderRight: '1px solid var(--md-sys-color-outline-variant)',
      backgroundColor: 'var(--md-sys-color-surface-container-lowest)',
      borderRadius: '16px 0 0 16px'
    }}>
      <Typography 
        variant="subtitle2" 
        sx={{ 
          mb: 2, 
          color: 'var(--md-sys-color-on-surface-variant)',
          fontWeight: 600,
          fontSize: '0.875rem',
          textTransform: 'uppercase',
          letterSpacing: '0.5px'
        }}
      >
        Quick Filters
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {rangeChips.map((chip) => (
          <Chip
            key={chip.label}
            label={chip.label}
            size="small"
            variant="outlined"
            onClick={() => onSelect(Array.isArray(chip.value) ? chip.value[0] : chip.value)}
            sx={{
              justifyContent: 'flex-start',
              width: 'auto',
              borderRadius: '8px',
              '&:hover': {
                backgroundColor: 'var(--md-sys-color-primary-container)',
                color: 'var(--md-sys-color-on-primary-container)',
              },
            }}
          />
        ))}
      </Box>
    </Box>
  );
};

// Quick Selection Components
const QuickSelectionChips: React.FC<{
  onSelect: (date: Dayjs) => void;
  type: 'date' | 'time' | 'range';
}> = ({ onSelect, type }) => {
  // For range type, use the new sidebar layout
  if (type === 'range') {
    return <QuickFiltersSidebar onSelect={onSelect} />;
  }

  const dateChips = [
    { label: 'Today', value: dayjs() },
    { label: 'Tomorrow', value: dayjs().add(1, 'day') },
    { label: 'This Week', value: dayjs().startOf('week') },
    { label: 'Next Week', value: dayjs().add(1, 'week').startOf('week') },
    { label: 'This Month', value: dayjs().startOf('month') },
    { label: 'Next Month', value: dayjs().add(1, 'month').startOf('month') },
  ];

  const timeChips = [
    { label: '9:00 AM', value: dayjs().hour(9).minute(0) },
    { label: '12:00 PM', value: dayjs().hour(12).minute(0) },
    { label: '5:00 PM', value: dayjs().hour(17).minute(0) },
    { label: 'Now', value: dayjs() },
  ];

  const chips = type === 'date' ? dateChips : timeChips;

  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
      {chips.map((chip) => (
        <Chip
          key={chip.label}
          label={chip.label}
          size="small"
          variant="outlined"
          onClick={() => onSelect(Array.isArray(chip.value) ? chip.value[0] : chip.value)}
          sx={{
            '&:hover': {
              backgroundColor: 'var(--md-sys-color-primary-container)',
              color: 'var(--md-sys-color-on-primary-container)',
            },
          }}
        />
      ))}
    </Box>
  );
};

// Common props interface
interface CommonDatePickerProps {
  label?: string;
  helperText?: string;
  error?: boolean;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  slotProps?: any;
  size?: 'small' | 'medium' | 'large';
}

// Date Picker Props
export interface DatePickerProps extends CommonDatePickerProps {
  value: Dayjs | null;
  onChange: (value: Dayjs | null) => void;
  minDate?: Dayjs;
  maxDate?: Dayjs;
  views?: Array<'year' | 'month' | 'day'>;
  format?: string;
}

// Date Time Picker Props
export interface DateTimePickerProps extends CommonDatePickerProps {
  value: Dayjs | null;
  onChange: (value: Dayjs | null) => void;
  minDateTime?: Dayjs;
  maxDateTime?: Dayjs;
  format?: string;
  showActionButtons?: boolean;
}

// Date Range Picker Props
export interface DateRangePickerProps extends CommonDatePickerProps {
  value: [Dayjs | null, Dayjs | null];
  onChange: (value: [Dayjs | null, Dayjs | null]) => void;
  minDate?: Dayjs;
  maxDate?: Dayjs;
  format?: string;
}

// Time Picker Props
export interface TimePickerProps extends CommonDatePickerProps {
  value: Dayjs | null;
  onChange: (value: Dayjs | null) => void;
  format?: string;
  showActionButtons?: boolean;
}

// Static Date Picker Props
export interface StaticDatePickerProps extends CommonDatePickerProps {
  value: Dayjs | null;
  onChange: (value: Dayjs | null) => void;
  minDate?: Dayjs;
  maxDate?: Dayjs;
  displayStaticWrapperAs?: 'desktop' | 'mobile';
}

// Standardize PaperProps and PopperProps for all picker variants
const commonPaperPopperProps = {
  className: 'custom-date-range-popper',
  sx: {
    borderRadius: '18px',
    border: '1.5px solid var(--md-sys-color-outline-variant)',
    boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
    backgroundColor: 'var(--md-sys-color-surface)',
    overflow: 'visible',
  },
};

// Add a hidden OpenPickerButton component
const HiddenOpenPickerButton = () => null;

// Enhanced DatePicker Component
export const EnhancedDatePicker: React.FC<DatePickerProps & {
  showQuickSelection?: boolean;
  showActionButtons?: boolean;
}> = ({
  value,
  onChange,
  label,
  helperText,
  error = false,
  disabled = false,
  required = false,
  className,
  minDate,
  maxDate,
  views,
  format = 'MM/DD/YYYY',
  slotProps,
  size = 'large',
  showQuickSelection = true,
  showActionButtons = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleQuickSelect = (date: Dayjs) => {
    onChange(date);
    if (showQuickSelection) {
      setIsOpen(false);
    }
  };

  const handleClear = () => {
    onChange(null);
  };

  const handleToday = () => {
    onChange(dayjs());
  };

  const customSlotProps = useMemo(() => ({
    ...slotProps,
    textField: {
      ...slotProps?.textField,
      error,
      required,
      InputProps: {
        className: sizeClasses[size],
        ...slotProps?.textField?.InputProps,
        onClick: (e: React.MouseEvent<HTMLDivElement>) => {
          if (!disabled) setIsOpen(true);
          if (slotProps?.textField?.InputProps?.onClick) {
            slotProps.textField.InputProps.onClick(e);
          }
        },
        startAdornment: (
          <span style={{ display: 'flex', alignItems: 'center', height: '100%', marginRight: 8 }}>
            <CalendarToday fontSize="small" />
          </span>
        ),
      },
      InputLabelProps: { shrink: false },
      inputProps: {
        ...slotProps?.textField?.inputProps,
        tabIndex: 0,
        readOnly: true, // Prevents manual typing, keeps picker UX
      },
    },
    layout: {
      ...slotProps?.layout,
      sx: {
        '& .MuiPickersLayout-root': {
          backgroundColor: 'var(--md-sys-color-surface)',
          borderRadius: '16px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
          border: '1px solid var(--md-sys-color-outline-variant)',
        },
      },
    },
    day: {
      ...slotProps?.day,
      sx: {
        borderRadius: '8px',
        margin: '2px',
        fontSize: '14px',
        fontWeight: 500,
        '&:hover': {
          backgroundColor: 'var(--md-sys-color-primary-container)',
          color: 'var(--md-sys-color-on-primary-container)',
        },
        '&.Mui-selected': {
          backgroundColor: 'var(--md-sys-color-primary)',
          color: 'var(--md-sys-color-on-primary)',
        },
        '&.MuiPickersDay-today': {
          border: '2px solid var(--md-sys-color-primary)',
          fontWeight: 600,
        },
      },
    },
  }), [slotProps, error, required, size, disabled]);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <EnhancedDatePickerWrapper style={{ maxWidth: 250 }}>
        <div className="flex flex-col">
          <FormLabel htmlFor={label} helpText={helperText}>{label}</FormLabel>
          <MuiDatePicker
            label=""
            value={value}
            onChange={onChange}
            disabled={disabled}
            format={format}
            minDate={minDate}
            maxDate={maxDate}
            open={isOpen}
            onOpen={() => setIsOpen(true)}
            onClose={() => setIsOpen(false)}
            views={views || ['year', 'month', 'day']}
            slotProps={customSlotProps}
            className={cn("w-full", className)}
            slots={{
              ...slotProps?.slots,
              layout: undefined,
              openPickerButton: HiddenOpenPickerButton,
            }}
          />
        </div>
      </EnhancedDatePickerWrapper>
    </LocalizationProvider>
  );
};

// Original DatePicker Component
export const DatePicker: React.FC<DatePickerProps> = ({
  value,
  onChange,
  label,
  helperText,
  error = false,
  disabled = false,
  required = false,
  className,
  minDate,
  maxDate,
  views,
  format = 'MM/DD/YYYY',
  slotProps,
  size = 'large',
}) => {
  const sizeSx = {
    small: {
      '& .MuiOutlinedInput-root': {
        borderRadius: '0.5rem',
        backgroundColor: 'var(--md-sys-color-surface-container)',
        '&:hover .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--md-sys-color-outline)',
        },
        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--md-sys-color-primary)',
          borderWidth: 2,
        },
        '&.Mui-error .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--md-sys-color-error)',
        },
      },
      '& .MuiInputBase-input': {
        padding: '0.5rem 0.75rem',
        fontSize: '14px',
      },
      '& .MuiInputAdornment-root': {
        color: 'var(--md-sys-color-on-surface-variant)',
      },
    },
    medium: {
      '& .MuiOutlinedInput-root': {
        borderRadius: '0.5rem',
        backgroundColor: 'var(--md-sys-color-surface-container)',
        '&:hover .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--md-sys-color-outline)',
        },
        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--md-sys-color-primary)',
          borderWidth: 2,
        },
        '&.Mui-error .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--md-sys-color-error)',
        },
      },
      '& .MuiInputBase-input': {
        padding: '0.75rem 1rem',
        fontSize: '1rem',
      },
      '& .MuiInputAdornment-root': {
        color: 'var(--md-sys-color-on-surface-variant)',
      },
    },
    large: {
      '& .MuiOutlinedInput-root': {
        borderRadius: '0.5rem',
        backgroundColor: 'var(--md-sys-color-surface-container)',
        '&:hover .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--md-sys-color-outline)',
        },
        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--md-sys-color-primary)',
          borderWidth: 2,
        },
        '&.Mui-error .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--md-sys-color-error)',
        },
      },
      '& .MuiInputBase-input': {
        padding: '1rem 1.25rem',
        fontSize: '1.125rem',
      },
      '& .MuiInputAdornment-root': {
        color: 'var(--md-sys-color-on-surface-variant)',
      },
    },
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <div className="flex flex-col" style={{ maxWidth: 250 }}>
        <FormLabel htmlFor={label} helpText={helperText}>{label}</FormLabel>
        <StyledDatePicker
          label=""
          value={value}
          onChange={onChange}
          disabled={disabled}
          format={format}
          minDate={minDate}
          maxDate={maxDate}
          views={views}
          slotProps={{
            textField: {
              error,
              required,
              InputProps: {
                className: sizeClasses[size],
              },
              InputLabelProps: { shrink: false },
              ...slotProps?.textField,
            },
            ...slotProps,
            PaperProps: {
              className: 'border border-[--md-sys-color-outline-variant] shadow-elevation-3 rounded-xl bg-[--md-sys-color-surface]',
              sx: sizeSx[size],
            },
          }}
          className={cn("w-full", className)}
          slots={{
            ...slotProps?.slots,
            openPickerButton: HiddenOpenPickerButton,
          }}
        />
      </div>
    </LocalizationProvider>
  );
};

// Date Time Picker Component
export const DateTimePicker: React.FC<DateTimePickerProps> = ({
  value,
  onChange,
  label,
  helperText,
  error = false,
  disabled = false,
  required = false,
  className,
  minDateTime,
  maxDateTime,
  format = 'MM/DD/YYYY hh:mm A',
  slotProps,
  size = 'large',
  showActionButtons = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleQuickSelect = (date: Dayjs) => {
    onChange(date);
  };

  const handleClear = () => {
    onChange(null);
  };

  const handleNow = () => {
    onChange(dayjs());
  };

  const customSlotProps = useMemo(() => ({
    ...slotProps,
    textField: {
      ...slotProps?.textField,
      error,
      required,
      InputProps: {
        className: sizeClasses[size],
        ...slotProps?.textField?.InputProps,
        onClick: (e: React.MouseEvent<HTMLDivElement>) => {
          if (!disabled) setIsOpen(true);
          if (slotProps?.textField?.InputProps?.onClick) {
            slotProps.textField.InputProps.onClick(e);
          }
        },
        startAdornment: (
          <span style={{ display: 'flex', alignItems: 'center', marginRight: 8 }}>
            <CalendarToday fontSize="small" />
          </span>
        ),
      },
      InputLabelProps: { shrink: false },
      inputProps: {
        ...slotProps?.textField?.inputProps,
        tabIndex: 0,
        readOnly: true,
      },
    },
    layout: {
      ...slotProps?.layout,
      sx: {
        '& .MuiPickersLayout-root': {
          backgroundColor: 'var(--md-sys-color-surface)',
          borderRadius: '16px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
          border: '1px solid var(--md-sys-color-outline-variant)',
      },
    },
    },
  }), [slotProps, error, required, size, disabled]);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <EnhancedDatePickerWrapper>
      <div className="flex flex-col" style={{ maxWidth: 250 }}>
          <FormLabel htmlFor={label} helpText={helperText}>{label}</FormLabel>
          <MuiDateTimePicker
          label=""
          value={value}
          onChange={onChange}
          disabled={disabled}
          format={format}
          minDateTime={minDateTime}
          maxDateTime={maxDateTime}
            open={isOpen}
            onOpen={() => setIsOpen(true)}
            onClose={() => setIsOpen(false)}
            slotProps={customSlotProps}
          className={cn("w-full", className)}
            slots={{
              ...slotProps?.slots,
              layout: showActionButtons ? (props: any) => {
                // Find the calendar and time picker children
                const calendar = Array.isArray(props.children) ? props.children[0] : props.children;
                const time = Array.isArray(props.children) ? props.children[1] : null;
                return (
                  <Box sx={{ display: 'flex', flexDirection: 'column', position: 'relative', height: 340 }}>
                    <Box sx={{ display: 'flex', minHeight: 0, alignItems: 'flex-start' }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
                        {calendar}
                      </Box>
                    </Box>
                    {/* Sticky Footer Action Bar */}
                    <Box sx={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      bottom: 0,
                      px: 1,
                      py: 1,
                      borderTop: '1px solid var(--md-sys-color-outline-variant)',
                      background: 'var(--md-sys-color-surface)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderRadius: '0 0 16px 16px',
                      zIndex: 2
                    }}>
                      <Button size="small" onClick={() => setIsOpen(false)} variant="text" sx={{ minWidth: 64 }}>
                        Cancel
                      </Button>
                      <Button size="small" onClick={() => setIsOpen(false)} variant="contained" sx={{ minWidth: 64 }}>
                        OK
                      </Button>
                    </Box>
                  </Box>
                );
              } : undefined,
              openPickerButton: HiddenOpenPickerButton,
            }}
        />
      </div>
      </EnhancedDatePickerWrapper>
    </LocalizationProvider>
  );
};

// Date Range Picker Component
export const EnhancedDateRangePicker: React.FC<DateRangePickerProps & {
  showQuickSelection?: boolean;
  showActionButtons?: boolean;
}> = ({
  value,
  onChange,
  label,
  helperText,
  error = false,
  disabled = false,
  required = false,
  className,
  minDate,
  maxDate,
  format = 'MM/DD/YYYY',
  slotProps,
  size = 'large',
  showQuickSelection = true,
  showActionButtons = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleQuickSelect = (date: Dayjs) => {
    // For range selection, use the selected date as start and add 7 days as end
    const endDate = date.add(7, 'day');
    onChange([date, endDate]);
    if (showQuickSelection) {
      setIsOpen(false);
    }
  };

  const handleClear = () => {
    onChange([null, null]);
  };

  const handleThisWeek = () => {
    onChange([dayjs().startOf('week'), dayjs().endOf('week')]);
  };

  const customSlotProps = useMemo(() => ({
    ...slotProps,
    textField: {
      ...slotProps?.textField,
      error,
      required,
      InputProps: {
        className: sizeClasses[size],
        ...slotProps?.textField?.InputProps,
        onClick: (e: React.MouseEvent<HTMLDivElement>) => {
          if (!disabled) setIsOpen(true);
          if (slotProps?.textField?.InputProps?.onClick) {
            slotProps.textField.InputProps.onClick(e);
          }
        },
        startAdornment: (
          <span style={{ display: 'flex', alignItems: 'center', marginRight: 8 }}>
            <DateRange fontSize="small" />
          </span>
        ),
      },
      InputLabelProps: { shrink: false },
      inputProps: {
        ...slotProps?.textField?.inputProps,
        tabIndex: 0,
        readOnly: true,
      },
    },
    layout: {
      ...slotProps?.layout,
      sx: {
        '& .MuiPickersLayout-root': {
          backgroundColor: 'var(--md-sys-color-surface)',
          borderRadius: '16px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
          border: '1px solid var(--md-sys-color-outline-variant)',
      },
    },
    },
    day: {
      ...slotProps?.day,
      sx: {
        borderRadius: '8px',
        margin: '2px',
        fontSize: '14px',
        fontWeight: 500,
        '&:hover': {
          backgroundColor: 'var(--md-sys-color-primary-container)',
          color: 'var(--md-sys-color-on-primary-container)',
        },
        '&.Mui-selected': {
          backgroundColor: 'var(--md-sys-color-primary)',
          color: 'var(--md-sys-color-on-primary)',
      },
        '&.MuiPickersDay-today': {
          border: '2px solid var(--md-sys-color-primary)',
          fontWeight: 600,
      },
    },
    },
  }), [slotProps, error, required, size, disabled]);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <div className="flex flex-col">
        <FormLabel htmlFor={label} helpText={helperText}>{label}</FormLabel>
        <MuiDateRangePicker
          calendars={1}
          localeText={{ start: 'Start date', end: 'End date' }}
          value={value}
          onChange={onChange}
          disabled={disabled}
          format={format}
          minDate={minDate}
          maxDate={maxDate}
          open={isOpen}
          onOpen={() => setIsOpen(true)}
          onClose={() => setIsOpen(false)}
          slotProps={customSlotProps}
          className={cn('w-full', className)}
          slots={{
            ...slotProps?.slots,
            layout: showActionButtons ? (props: any) => (
              <Box sx={{ display: 'flex', flexDirection: 'column', position: 'relative',height: 420, minWidth: 420,}}>
                <Box sx={{ display: 'flex', flex: 1, minHeight: 0 }}>
                  {/* Calendar (left) */}
                  <Box sx={{ flex: 1, p: 2, minWidth: 0 }}>
                    {props.children}
                  </Box>
                  {/* Divider */}
                  <Divider orientation="vertical" flexItem sx={{ mx: 0, my: 2, borderColor: 'var(--md-sys-color-outline-variant)' }} />
                  {/* Quick Filters Sidebar (right) */}
                  <Box sx={{ width: 160, p: 2, display: 'flex', flexDirection: 'column', alignItems: 'baseline', gap: 1 }}>
                    <Typography variant="caption" sx={{ mb: 1, color: 'var(--md-sys-color-on-surface-variant)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      Quick Filters
                    </Typography>
                    {[
                      { label: 'This Week', value: [dayjs().startOf('week'), dayjs().endOf('week')] },
                      { label: 'Last Week', value: [dayjs().subtract(1, 'week').startOf('week'), dayjs().subtract(1, 'week').endOf('week')] },
                      { label: 'Last 7 Days', value: [dayjs().subtract(6, 'day'), dayjs()] },
                      { label: 'Current Month', value: [dayjs().startOf('month'), dayjs().endOf('month')] },
                      { label: 'Last 45 Days', value: [dayjs().subtract(45, 'day'), dayjs()] },
                    ].map((chip) => (
                      <Button
                        key={chip.label}
                        variant="outlined"
                        size="small"
                        sx={{ justifyContent: 'flex-start', borderRadius: 2, textTransform: 'none', fontWeight: 500, width: 'auto' }}
                        onClick={() => onChange(chip.value as [Dayjs, Dayjs])}
                      >
                        {chip.label}
                      </Button>
                    ))}
                    <Button
                      variant="text"
                      size="small"
                      sx={{ mt: 1, color: 'var(--md-sys-color-error)', fontWeight: 500 }}
                      onClick={() => onChange([null, null])}
                    >
                      Reset
                    </Button>
                  </Box>
                </Box>
                {/* Sticky Footer Action Bar */}
                <Box sx={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  bottom: 0,
                  p: 2,
                  borderTop: '1px solid var(--md-sys-color-outline-variant)',
                  background: 'var(--md-sys-color-surface)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderRadius: '0 0 16px 16px',
                  zIndex: 2
                }}>
                  <Button size="small" onClick={() => onChange([null, null])} variant="outlined" startIcon={<Clear />}>
                    Clear
                  </Button>
                  <Button size="small" onClick={() => setIsOpen(false)} variant="contained" startIcon={<Check />}>
                    Apply
                  </Button>
                </Box>
              </Box>
            ) : undefined,
            openPickerButton: HiddenOpenPickerButton,
          }}
        />
      </div>
    </LocalizationProvider>
  );
};

export const DateTimeRangePicker: React.FC<DateRangePickerProps> = ({
  value,
  onChange,
  label,
  helperText,
  error = false,
  disabled = false,
  required = false,
  className,
  minDate,
  maxDate,
  format = 'MM/DD/YYYY hh:mm A',
  slotProps,
  size = 'large',
}) => {
  const sizeClasses = {
    small: 'h-9 !text-[14px] px-2 !pl-2 !pr-2',
    medium: 'h-11 text-base px-3',
    large: 'h-14 text-lg px-4',
  };

  const sizeSx = {
    small: {
      '& .MuiOutlinedInput-root': {
        borderRadius: '0.5rem',
        backgroundColor: 'var(--md-sys-color-surface-container)',
        '&:hover .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--md-sys-color-outline)',
        },
        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--md-sys-color-primary)',
          borderWidth: 2,
        },
        '&.Mui-error .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--md-sys-color-error)',
        },
      },
      '& .MuiInputBase-input': {
        padding: '0.5rem 0.75rem',
        fontSize: '14px',
      },
      '& .MuiInputAdornment-root': {
        color: 'var(--md-sys-color-on-surface-variant)',
      },
    },
    medium: {
      '& .MuiOutlinedInput-root': {
        borderRadius: '0.5rem',
        backgroundColor: 'var(--md-sys-color-surface-container)',
        '&:hover .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--md-sys-color-outline)',
        },
        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--md-sys-color-primary)',
          borderWidth: 2,
        },
        '&.Mui-error .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--md-sys-color-error)',
        },
      },
      '& .MuiInputBase-input': {
        padding: '0.75rem 1rem',
        fontSize: '1rem',
      },
      '& .MuiInputAdornment-root': {
        color: 'var(--md-sys-color-on-surface-variant)',
      },
    },
    large: {
      '& .MuiOutlinedInput-root': {
        borderRadius: '0.5rem',
        backgroundColor: 'var(--md-sys-color-surface-container)',
        '&:hover .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--md-sys-color-outline)',
        },
        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--md-sys-color-primary)',
          borderWidth: 2,
        },
        '&.Mui-error .MuiOutlinedInput-notchedOutline': {
          borderColor: 'var(--md-sys-color-error)',
        },
      },
      '& .MuiInputBase-input': {
        padding: '1rem 1.25rem',
        fontSize: '1.125rem',
      },
      '& .MuiInputAdornment-root': {
        color: 'var(--md-sys-color-on-surface-variant)',
      },
    },
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <div className="flex flex-col">
        <FormLabel htmlFor={label} helpText={helperText}>{label}</FormLabel>
        <StyledDateTimeRangePicker
          localeText={{ start: 'Start date & time', end: 'End date & time' }}
          value={value}
          onChange={onChange}
          disabled={disabled}
          format={format}
          minDate={minDate}
          maxDate={maxDate}
          slotProps={{
            textField: {
              error,
              required,
              InputProps: {
                className: sizeClasses[size],
              },
              InputLabelProps: { shrink: false },
              ...slotProps?.textField,
            },
            ...slotProps,
            PaperProps: {
              className: 'border border-[--md-sys-color-outline-variant] shadow-elevation-3 rounded-xl bg-[--md-sys-color-surface]',
              sx: sizeSx[size],
            },
          }}
          className={cn("w-full", className)}
          slots={{
            ...slotProps?.slots,
            openPickerButton: HiddenOpenPickerButton,
          }}
        />
      </div>
    </LocalizationProvider>
  );
};

// TimePicker Component
export const TimePicker: React.FC<TimePickerProps> = ({
  value,
  onChange,
  label,
  helperText,
  error = false,
  disabled = false,
  required = false,
  className,
  format = 'hh:mm A',
  slotProps,
  size = 'large',
  showActionButtons = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [ampm, setAmpm] = useState(format === 'hh:mm A');

  const handleQuickSelect = (date: Dayjs) => {
    onChange(date);
  };

  const handleClear = () => {
    onChange(null);
  };

  const handleNow = () => {
    onChange(dayjs());
  };

  const handleFormatToggle = () => {
    setAmpm((prev) => !prev);
  };

  const customSlotProps = useMemo(() => ({
    ...slotProps,
    textField: {
      ...slotProps?.textField,
      error,
      required,
      InputProps: {
        className: sizeClasses[size],
        ...slotProps?.textField?.InputProps,
        onClick: (e: React.MouseEvent<HTMLDivElement>) => {
          if (!disabled) setIsOpen(true);
          if (slotProps?.textField?.InputProps?.onClick) {
            slotProps.textField.InputProps.onClick(e);
          }
        },
        startAdornment: (
          <span style={{ display: 'flex', alignItems: 'center', marginRight: 8 }}>
            <AccessTime fontSize="small" />
          </span>
        ),
        },
      InputLabelProps: { shrink: false },
      inputProps: {
        ...slotProps?.textField?.inputProps,
        tabIndex: 0,
        readOnly: true,
      },
    },
    layout: {
      ...slotProps?.layout,
      sx: {
        '& .MuiPickersLayout-root': {
          backgroundColor: 'var(--md-sys-color-surface)',
          borderRadius: '16px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
          border: '1px solid var(--md-sys-color-outline-variant)',
      },
    },
    },
    clock: {
      ...slotProps?.clock,
    },
  }), [slotProps, error, required, size, disabled]);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <EnhancedTimePickerWrapper style={{ maxWidth: 240 }}>
      <div className="flex flex-col">
          <FormLabel htmlFor={label} helpText={helperText}>{label}</FormLabel>
          <MuiTimePicker
            label=""
            value={value}
            onChange={onChange}
            disabled={disabled}
            format={ampm ? 'hh:mm A' : 'HH:mm'}
            ampm={ampm}
            open={isOpen}
            onOpen={() => setIsOpen(true)}
            onClose={() => setIsOpen(false)}
            slotProps={customSlotProps}
            className={cn('w-full', className)}
            slots={{
              ...slotProps?.slots,
              layout: showActionButtons ? (props: any) => (
                <Box sx={{ position: 'relative' }}>
                  {props.children}
                  {/* Sticky Footer Action Bar */}
                  <Box sx={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    px: 1,
                    py: 1,
                    borderTop: '1px solid var(--md-sys-color-outline-variant)',
                    background: 'var(--md-sys-color-surface)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderRadius: '0 0 16px 16px',
                    zIndex: 2,
                  }}>
                    <Button size="small" onClick={() => setIsOpen(false)} variant="text" sx={{ minWidth: 64 }}>
                      Cancel
                    </Button>
                    <Button size="small" onClick={() => setIsOpen(false)} variant="contained" sx={{ minWidth: 64 }}>
                      OK
                    </Button>
                  </Box>
                </Box>
              ) : undefined,
              openPickerButton: HiddenOpenPickerButton,
            }}
        />
      </div>
      </EnhancedTimePickerWrapper>
    </LocalizationProvider>
  );
};

// StaticDatePicker Component
export const StaticDatePicker: React.FC<StaticDatePickerProps> = ({
  value,
  onChange,
  disabled = false,
  className,
  minDate,
  maxDate,
  displayStaticWrapperAs = 'desktop',
  slotProps,
  size = 'large',
}) => {
  const sizeSx = {
    small: {
      '& .MuiPickersDay-root': {
        fontSize: '0.875rem',
        height: '32px',
        width: '32px',
      },
    },
    medium: {
      '& .MuiPickersDay-root': {
        fontSize: '1rem',
        height: '36px',
        width: '36px',
      },
    },
    large: {
      '& .MuiPickersDay-root': {
        fontSize: '1.125rem',
        height: '40px',
        width: '40px',
      },
    },
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <StyledStaticDatePicker
          value={value}
          onChange={onChange}
          disabled={disabled}
        minDate={minDate}
        maxDate={maxDate}
        displayStaticWrapperAs={displayStaticWrapperAs}
          slotProps={{
            ...slotProps,
            PaperProps: {
              className: 'border border-[--md-sys-color-outline-variant] shadow-elevation-3 rounded-xl bg-[--md-sys-color-surface]',
              sx: sizeSx[size],
            },
          }}
          className={cn("w-full", className)}
        />
    </LocalizationProvider>
  );
};

export const BasicPickersMD3: React.FC<{
  dateValue: Dayjs | null;
  onDateChange: (v: Dayjs | null) => void;
  timeValue: Dayjs | null;
  onTimeChange: (v: Dayjs | null) => void;
  dateTimeValue: Dayjs | null;
  onDateTimeChange: (v: Dayjs | null) => void;
}> = ({ dateValue, onDateChange, timeValue, onTimeChange, dateTimeValue, onDateTimeChange }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    <DatePicker
      label="Date Picker"
      value={dateValue}
      onChange={onDateChange}
      helperText="Select a date"
      size="medium"
    />
    <TimePicker
      label="Time Picker"
      value={timeValue}
      onChange={onTimeChange}
      helperText="Select a time"
      size="medium"
    />
    <DateTimePicker
      label="Date & Time Picker"
      value={dateTimeValue}
      onChange={onDateTimeChange}
      helperText="Select date & time"
      size="medium"
    />
  </div>
);

export const AdvancedPickersMD3: React.FC<{
  dateRangeValue: [Dayjs | null, Dayjs | null];
  onDateRangeChange: (v: [Dayjs | null, Dayjs | null]) => void;
  dateTimeRangeValue: [Dayjs | null, Dayjs | null];
  onDateTimeRangeChange: (v: [Dayjs | null, Dayjs | null]) => void;
}> = ({ dateRangeValue, onDateRangeChange, dateTimeRangeValue, onDateTimeRangeChange }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <EnhancedDateRangePicker
      label="Date Range Picker"
      value={dateRangeValue}
      onChange={onDateRangeChange}
      helperText="Select a date range"
      size="medium"
    />
    <DateTimeRangePicker
      label="Date & Time Range Picker"
      value={dateTimeRangeValue}
      onChange={onDateTimeRangeChange}
      helperText="Select date & time range"
      size="medium"
    />
  </div>
);

export const ErrorVariantsMD3: React.FC<{
  errorDate: Dayjs | null;
  onErrorDateChange: (v: Dayjs | null) => void;
}> = ({ errorDate, onErrorDateChange }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    <div>
      <EnhancedDatePicker
        label="Default State"
        value={errorDate}
        onChange={onErrorDateChange}
        helperText="Default state"
        size="small"
      />
    </div>
    <div>
      <EnhancedDatePicker
        label="Error State"
        value={errorDate}
        onChange={onErrorDateChange}
        helperText="Invalid date selected"
        error
        size="small"
      />
    </div>
    <div>
      <EnhancedDatePicker
        label="Disabled State"
        value={errorDate}
        onChange={onErrorDateChange}
        helperText="This picker is disabled"
        disabled
        size="small"
      />
    </div>
  </div>
);

export const StaticPickersMD3: React.FC<{
  staticDate: Dayjs | null;
  onStaticDateChange: (v: Dayjs | null) => void;
}> = ({ staticDate, onStaticDateChange }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <StaticDatePicker
      value={staticDate}
      onChange={onStaticDateChange}
    />
  </div>
);

export const LoyaltyUseCasesMD3: React.FC<{
  birthDate: Dayjs | null;
  onBirthDateChange: (v: Dayjs | null) => void;
  anniversaryDate: Dayjs | null;
  onAnniversaryDateChange: (v: Dayjs | null) => void;
  campaignRange: [Dayjs | null, Dayjs | null];
  onCampaignRangeChange: (v: [Dayjs | null, Dayjs | null]) => void;
  dailyCutoff: Dayjs | null;
  onDailyCutoffChange: (v: Dayjs | null) => void;
  rewardAvailable: Dayjs | null;
  onRewardAvailableChange: (v: Dayjs | null) => void;
  rewardExpires: Dayjs | null;
  onRewardExpiresChange: (v: Dayjs | null) => void;
}> = ({
  birthDate, onBirthDateChange, anniversaryDate, onAnniversaryDateChange,
  campaignRange, onCampaignRangeChange, dailyCutoff, onDailyCutoffChange,
  rewardAvailable, onRewardAvailableChange, rewardExpires, onRewardExpiresChange
}) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    {/* Member Registration */}
    <div className="p-4 rounded-lg border border-[--md-sys-color-outline-variant]">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 bg-[--md-sys-color-primary] rounded-full"></div>
        <h4 className="font-medium text-[--md-sys-color-on-surface]">Member Registration</h4>
      </div>
      <div className="space-y-4">
        <EnhancedDatePicker
          label="Birth Date"
          value={birthDate}
          onChange={onBirthDateChange}
          helperText="For birthday rewards"
          size="small"
        />
        <EnhancedDatePicker
          label="Anniversary Date"
          value={anniversaryDate}
          onChange={onAnniversaryDateChange}
          helperText="For loyalty milestones"
          size="small"
        />
      </div>
      <p className="bg-[--md-sys-color-surface] p-2 rounded mt-3 text-xs text-[--md-sys-color-on-surface-variant]">
        Capture important dates for personalized rewards and anniversary celebrations.
      </p>
    </div>
    {/* Campaign Management */}
    <div className="p-4 rounded-lg border border-[--md-sys-color-outline-variant]">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 bg-[--md-sys-color-secondary] rounded-full"></div>
        <h4 className="font-medium text-[--md-sys-color-on-surface]">Campaign Management</h4>
      </div>
      <div className="space-y-4">
        <EnhancedDateRangePicker
          label="Campaign Period"
          value={campaignRange}
          onChange={onCampaignRangeChange}
          helperText="Start and end dates"
          size="small"
        />
        <TimePicker
          label="Daily Cutoff"
          value={dailyCutoff}
          onChange={onDailyCutoffChange}
          helperText="When daily limits reset"
          size="small"
        />
      </div>
      <p className="bg-[--md-sys-color-surface] p-2 rounded mt-3 text-xs text-[--md-sys-color-on-surface-variant]">
        Set campaign durations and daily limits for point earning and redemption.
      </p>
    </div>
    {/* Reward Scheduling */}
    <div className="p-4 rounded-lg border border-[--md-sys-color-outline-variant]">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-2 h-2 bg-[--md-sys-color-error] rounded-full"></div>
        <h4 className="font-medium text-[--md-sys-color-on-surface]">Reward Scheduling</h4>
      </div>
      <div className="space-y-4">
        <DateTimePicker
          label="Reward Available"
          value={rewardAvailable}
          onChange={onRewardAvailableChange}
          helperText="When reward unlocks"
          size="small"
        />
        <DateTimePicker
          label="Reward Expires"
          value={rewardExpires}
          onChange={onRewardExpiresChange}
          helperText="When reward expires"
          size="small"
        />
      </div>
      <p className="bg-[--md-sys-color-surface] p-2 rounded mt-3 text-xs text-[--md-sys-color-on-surface-variant]">
        Schedule reward availability and expiration for time-sensitive promotions.
      </p>
    </div>
  </div>
);

export const SizeVariantsMD3: React.FC<{
  dateValue: Dayjs | null;
  onDateChange: (v: Dayjs | null) => void;
  timeValue: Dayjs | null;
  onTimeChange: (v: Dayjs | null) => void;
  dateTimeValue: Dayjs | null;
  onDateTimeChange: (v: Dayjs | null) => void;
}> = ({ dateValue, onDateChange, timeValue, onTimeChange, dateTimeValue, onDateTimeChange }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    <div>
      <h4 className="font-semibold mb-2 text-[--md-sys-color-on-surface]">Small</h4>
      <EnhancedDatePicker
        label="Date Picker"
        value={dateValue}
        onChange={onDateChange}
        size="small"
      />
    </div>
    <div>
      <h4 className="font-semibold mb-2 text-[--md-sys-color-on-surface]">Medium</h4>
      <EnhancedDatePicker
        label="Date Picker"
        value={dateValue}
        onChange={onDateChange}
        size="medium"
      />
    </div>
    <div>
      <h4 className="font-semibold mb-2 text-[--md-sys-color-on-surface]">Large (Default)</h4>
      <EnhancedDatePicker
        label="Date Picker"
        value={dateValue}
        onChange={onDateChange}
        size="large"
      />
    </div>
  </div>
);

export const DisabledVariantsMD3: React.FC<{
  disabledDate: Dayjs | null;
  onDisabledDateChange: (v: Dayjs | null) => void;
}> = ({ disabledDate, onDisabledDateChange }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <DatePicker
      label="Disabled Date Picker"
      value={disabledDate}
      onChange={onDisabledDateChange}
      disabled
      helperText="This picker is disabled"
      size="medium"
    />
  </div>
);

export const LoyaltyDashboardMD3: React.FC<{
  promotionStart: Dayjs | null;
  onPromotionStartChange: (v: Dayjs | null) => void;
  promotionEnd: Dayjs | null;
  onPromotionEndChange: (v: Dayjs | null) => void;
  dailyResetTime: Dayjs | null;
  onDailyResetTimeChange: (v: Dayjs | null) => void;
}> = ({ promotionStart, onPromotionStartChange, promotionEnd, onPromotionEndChange, dailyResetTime, onDailyResetTimeChange }) => (
  <div className="p-6 rounded-lg border border-[--md-sys-color-outline-variant]">
    <div className="flex items-center justify-between mb-4">
      <h4 className="text-lg font-semibold text-[--md-sys-color-on-primary-container]">Rewards Calendar</h4>
      <div className="flex items-center gap-2">
        <div className="w-3 h-3 bg-[--md-sys-color-primary] rounded-full"></div>
        <span className="text-sm text-[--md-sys-color-on-primary-container]">Active Period</span>
      </div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-3">
        <DatePicker
          label="Promotion Start"
          value={promotionStart}
          onChange={onPromotionStartChange}
          helperText="Select promotion start date"
          size="medium"
        />
        <TimePicker
          label="Daily Reset Time"
          value={dailyResetTime}
          onChange={onDailyResetTimeChange}
          helperText="When points reset daily"
          size="medium"
        />
      </div>
      <div className="space-y-3">
        <DatePicker
          label="Promotion End"
          value={promotionEnd}
          onChange={onPromotionEndChange}
          helperText="Select promotion end date"
          size="medium"
        />
        <div className="p-3 bg-[--md-sys-color-surface] rounded-lg">
          <p className="text-sm text-[--md-sys-color-on-surface-variant]">
            <strong>Current Points:</strong> 2,450
          </p>
          <p className="text-sm text-[--md-sys-color-on-surface-variant]">
            <strong>Next Reward:</strong> 500 points away
          </p>
        </div>
      </div>
    </div>
    <div className="flex justify-end mt-4 gap-2">
      <CustomButton variant="outlined" size="medium">
        Save Settings
      </CustomButton>
      <CustomButton variant="filled" size="medium" leftIcon={<Check className="w-4 h-4" />}>
        Activate Promotion
      </CustomButton>
    </div>
  </div>
);

export const EnhancedTimePicker: React.FC<TimePickerProps & {
  showQuickSelection?: boolean;
  showActionButtons?: boolean;
  hourFormat?: 12 | 24;
}> = ({
  value,
  onChange,
  label,
  helperText,
  error = false,
  disabled = false,
  required = false,
  className,
  format = 'hh:mm A',
  slotProps,
  size = 'large',
  showQuickSelection = true,
  showActionButtons = true,
  hourFormat = 12,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [ampm, setAmpm] = useState(hourFormat === 12);

  const handleQuickSelect = (date: Dayjs) => {
    onChange(date);
    if (showQuickSelection) {
      setIsOpen(false);
    }
  };

  const handleClear = () => {
    onChange(null);
  };

  const handleNow = () => {
    onChange(dayjs());
  };

  const handleFormatToggle = () => {
    setAmpm((prev) => !prev);
  };

  const customSlotProps = useMemo(() => ({
    ...slotProps,
    textField: {
      ...slotProps?.textField,
      error,
      required,
      InputProps: {
        className: sizeClasses[size],
        ...slotProps?.textField?.InputProps,
        onClick: (e: React.MouseEvent<HTMLDivElement>) => {
          if (!disabled) setIsOpen(true);
          if (slotProps?.textField?.InputProps?.onClick) {
            slotProps.textField.InputProps.onClick(e);
          }
        },
        startAdornment: (
          <span style={{ display: 'flex', alignItems: 'center', marginRight: 8 }}>
            <AccessTime fontSize="small" />
          </span>
        ),
        },
      InputLabelProps: { shrink: false },
      inputProps: {
        ...slotProps?.textField?.inputProps,
        tabIndex: 0,
        readOnly: true,
      },
    },
    layout: {
      ...slotProps?.layout,
      sx: {
        '& .MuiPickersLayout-root': {
          backgroundColor: 'var(--md-sys-color-surface)',
          borderRadius: '16px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
          border: '1px solid var(--md-sys-color-outline-variant)',
      },
    },
    },
    clock: {
      ...slotProps?.clock,
      sx: {
        '& .MuiClockNumber-root': {
          fontSize: '14px',
          fontWeight: 500,
          '&:hover': {
            backgroundColor: 'var(--md-sys-color-primary-container)',
            color: 'var(--md-sys-color-on-primary-container)',
          },
        },
        '& .MuiClockPointer-root': {
          backgroundColor: 'var(--md-sys-color-primary)',
        },
        '& .MuiMultiSectionDigitalClockSection-item': {
          padding: '4px !important',
          width: '36px !important',
          fontSize: '14px !important',
        },
        '& .MuiButtonBase-root.MuiMenuItem-root': {
          padding: '4px !important',
          width: '36px !important',
          fontSize: '14px !important',
      },
        '& .MuiMultiSectionDigitalClockSection-item.MuiButtonBase-root': {
          padding: '4px !important',
          width: '36px !important',
          fontSize: '14px !important',
        },
      },
    },
  }), [slotProps, error, required, size, disabled]);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <EnhancedTimePickerWrapper style={{ maxWidth: 240 }}>
      <div className="flex flex-col">
          <FormLabel htmlFor={label} helpText={helperText}>{label}</FormLabel>
          <MuiTimePicker
            label=""
            value={value}
            onChange={onChange}
            disabled={disabled}
            format={ampm ? 'hh:mm A' : 'HH:mm'}
            ampm={ampm}
            open={isOpen}
            onOpen={() => setIsOpen(true)}
            onClose={() => setIsOpen(false)}
            slotProps={customSlotProps}
            className={cn('w-full', className)}
            slots={{
              ...slotProps?.slots,
              layout: showActionButtons ? (props: any) => (
                <Box sx={{ position: 'relative' }}>
                  {props.children}
                  {/* Sticky Footer Action Bar */}
                  <Box sx={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    px: 1,
                    py: 1,
                    borderTop: '1px solid var(--md-sys-color-outline-variant)',
                    background: 'var(--md-sys-color-surface)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderRadius: '0 0 16px 16px',
                    zIndex: 2,
                  }}>
                    <Button size="small" onClick={() => setIsOpen(false)} variant="text" sx={{ minWidth: 64 }}>
                      Cancel
                    </Button>
                    <Button size="small" onClick={() => setIsOpen(false)} variant="contained" sx={{ minWidth: 64 }}>
                      OK
                    </Button>
                  </Box>
                </Box>
              ) : undefined,
              openPickerButton: HiddenOpenPickerButton,
            }}
        />
      </div>
      </EnhancedTimePickerWrapper>
    </LocalizationProvider>
  );
};

// Enhanced DateTimePicker Component
export const EnhancedDateTimePicker: React.FC<DateTimePickerProps & {
  showQuickSelection?: boolean;
  showActionButtons?: boolean;
}> = ({
  value,
  onChange,
  label,
  helperText,
  error = false,
  disabled = false,
  required = false,
  className,
  minDateTime,
  maxDateTime,
  format = 'MM/DD/YYYY hh:mm A',
  slotProps,
  size = 'large',
  showQuickSelection = true,
  showActionButtons = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleQuickSelect = (date: Dayjs) => {
    onChange(date);
    if (showQuickSelection) {
      setIsOpen(false);
    }
  };

  const handleClear = () => {
    onChange(null);
  };

  const handleNow = () => {
    onChange(dayjs());
  };

  const customSlotProps = useMemo(() => ({
    ...slotProps,
    textField: {
      ...slotProps?.textField,
      error,
      required,
      InputProps: {
        className: sizeClasses[size],
        ...slotProps?.textField?.InputProps,
        onClick: (e: React.MouseEvent<HTMLDivElement>) => {
          if (!disabled) setIsOpen(true);
          if (slotProps?.textField?.InputProps?.onClick) {
            slotProps.textField.InputProps.onClick(e);
          }
        },
        startAdornment: (
          <span style={{ display: 'flex', alignItems: 'center', marginRight: 8 }}>
            <CalendarToday fontSize="small" />
          </span>
        ),
        },
      InputLabelProps: { shrink: false },
      inputProps: {
        ...slotProps?.textField?.inputProps,
        tabIndex: 0,
        readOnly: true,
      },
    },
    layout: {
      ...slotProps?.layout,
      sx: {
        '& .MuiPickersLayout-root': {
          backgroundColor: 'var(--md-sys-color-surface)',
          borderRadius: '16px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
          border: '1px solid var(--md-sys-color-outline-variant)',
      },
    },
    },
  }), [slotProps, error, required, size, disabled]);

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <EnhancedDatePickerWrapper>
        <div className="flex flex-col">
          <FormLabel htmlFor={label} helpText={helperText}>{label}</FormLabel>
          <MuiDateTimePicker
            label=""
            value={value}
            onChange={onChange}
            disabled={disabled}
            format={format}
            minDateTime={minDateTime}
            maxDateTime={maxDateTime}
            open={isOpen}
            onOpen={() => setIsOpen(true)}
            onClose={() => setIsOpen(false)}
            slotProps={customSlotProps}
            className={cn("w-full", className)}
            slots={{
              ...slotProps?.slots,
              layout: showActionButtons ? (props: any) => {
                // Find the calendar and time picker children
                const calendar = Array.isArray(props.children) ? props.children[0] : props.children;
                const time = Array.isArray(props.children) ? props.children[1] : null;
                return (
                  <Box sx={{ display: 'flex', flexDirection: 'column', position: 'relative', width: 420, minWidth: 420, maxWidth: 420, height: 420 }}>
                    <Box sx={{ display: 'flex', minHeight: 0, alignItems: 'flex-start' }}>
                      <Box sx={{ width: 300, minWidth: 300, maxWidth: 300, p: 2, display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
                        {calendar}
                      </Box>
                      {/* Divider */}
                      <Divider orientation="vertical" flexItem sx={{ mx: 0, my: 2, borderColor: 'var(--md-sys-color-outline-variant)' }} />
                      {/* Time selection (right) */}
                      <Box sx={{ width: 120, minWidth: 120, maxWidth: 120, p: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start' }}>
                        {time}
                      </Box>
                    </Box>
                    {/* Sticky Footer Action Bar */}
                    <Box sx={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      bottom: 0,
                      px: 1,
                      py: 1,
                      borderTop: '1px solid var(--md-sys-color-outline-variant)',
                      background: 'var(--md-sys-color-surface)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderRadius: '0 0 16px 16px',
                      zIndex: 2
                    }}>
                      <Button size="small" onClick={() => setIsOpen(false)} variant="text" sx={{ minWidth: 64 }}>
                        Cancel
                      </Button>
                      <Button size="small" onClick={() => setIsOpen(false)} variant="contained" sx={{ minWidth: 64 }}>
                        OK
                      </Button>
                    </Box>
                  </Box>
                );
              } : undefined,
              openPickerButton: HiddenOpenPickerButton,
            }}
          />
        </div>
      </EnhancedDatePickerWrapper>
    </LocalizationProvider>
  );
};