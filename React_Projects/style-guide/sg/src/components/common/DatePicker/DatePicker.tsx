import {
  AccessTime,
  CalendarToday,
  Check,
  Clear,
  DateRange
} from "@mui/icons-material";
import {
  Box,
  Button,
  Chip,
  Divider,
  Typography
} from "@mui/material";
import { styled } from "@mui/material/styles";
import {
  LocalizationProvider,
  DatePicker as MuiDatePicker,
  DateRangePicker as MuiDateRangePicker,
  DateTimePicker as MuiDateTimePicker,
  DateTimeRangePicker as MuiDateTimeRangePicker,
  StaticDatePicker as MuiStaticDatePicker,
  TimePicker as MuiTimePicker,
} from "@mui/x-date-pickers-pro";
import { AdapterDateFns } from "@mui/x-date-pickers-pro/AdapterDateFns";
import React, { useEffect, useMemo, useState } from "react";

import { cn } from "../../../utils/cn";
import { Button as CustomButton } from "../Button";
import { FormLabel } from "../FormLabel";
import { Typography as RdsTypoGraphy } from "../Typography";

// Size classes definition - only small variant
const sizeClasses = "h-9 text-xs px-3";

// Styled components for consistent M3 styling - small size only
const StyledDatePicker = styled(MuiDatePicker)({
  "& .MuiOutlinedInput-root": {
    borderRadius: "4px !important",
    backgroundColor: "var(--md-sys-color-surface-container) !important",
    minHeight: "36px !important",
    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--md-sys-color-outline) !important",
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--md-sys-color-primary) !important",
      borderWidth: "2px !important",
    },
    "&.Mui-error .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--md-sys-color-error) !important",
    },
  },
  "& .MuiInputBase-input": {
    padding: "0.375rem 0.75rem !important",
    fontSize: "0.875rem !important",
    verticalAlign: "middle !important",
  },
  "& .MuiInputAdornment-root": {
    color: "var(--md-sys-color-on-surface-variant) !important",
  },
});

const StyledDateTimePicker = styled(MuiDateTimePicker)({
  "& .MuiOutlinedInput-root": {
    borderRadius: "4px !important",
    backgroundColor: "var(--md-sys-color-surface-container) !important",
    minHeight: "36px !important",
    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--md-sys-color-outline) !important",
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--md-sys-color-primary) !important",
      borderWidth: "2px !important",
    },
    "&.Mui-error .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--md-sys-color-error) !important",
    },
  },
  "& .MuiInputBase-input": {
    padding: "0.375rem 0.75rem !important",
    fontSize: "0.875rem !important",
    lineHeight: "1.2 !important",
  },
  "& .MuiInputAdornment-root": {
    color: "var(--md-sys-color-on-surface-variant) !important",
  },
});

const StyledDateRangePicker = styled(MuiDateRangePicker)({
  "& .MuiOutlinedInput-root": {
    borderRadius: "4px !important",
    backgroundColor: "var(--md-sys-color-surface-container) !important",
    minHeight: "36px !important",
    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--md-sys-color-outline) !important",
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--md-sys-color-primary) !important",
      borderWidth: "2px !important",
    },
    "&.Mui-error .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--md-sys-color-error) !important",
    },
  },
  "& .MuiInputBase-input": {
    padding: "0.375rem 0.75rem !important",
    fontSize: "0.875rem !important",
    lineHeight: "1.2 !important",
  },
  "& .MuiInputAdornment-root": {
    color: "var(--md-sys-color-on-surface-variant) !important",
  },
});

const StyledDateTimeRangePicker = styled(MuiDateTimeRangePicker)({
  "& .MuiOutlinedInput-root": {
    borderRadius: "4px !important",
    backgroundColor: "var(--md-sys-color-surface-container) !important",
    minHeight: "36px !important",
    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--md-sys-color-outline) !important",
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--md-sys-color-primary) !important",
      borderWidth: "2px !important",
    },
    "&.Mui-error .MuiOutlinedInput-notchedOutline": {
      borderColor: "var(--md-sys-color-error) !important",
    },
  },
  "& .MuiInputBase-input": {
    padding: "0.375rem 0.75rem !important",
    fontSize: "0.875rem !important",
    lineHeight: "1.2 !important",
  },
  "& .MuiInputAdornment-root": {
    color: "var(--md-sys-color-on-surface-variant) !important",
  },
});

// Styled components for consistent M3 styling
const StyledStaticDatePicker = styled(MuiStaticDatePicker)({
  "& .MuiPickersDay-root": {
    borderRadius: "4px !important",
    margin: "2px !important",
    fontSize: "14px !important",
    fontWeight: "500 !important",
    "&:hover": {
      backgroundColor: "var(--md-sys-color-primary-container) !important",
      color: "var(--md-sys-color-on-primary-container) !important",
    },
    "&.Mui-selected": {
      backgroundColor: "var(--md-sys-color-primary) !important",
      color: "var(--md-sys-color-on-primary) !important",
    },
    "&.MuiPickersDay-today": {
      border: "2px solid var(--md-sys-color-primary) !important",
      fontWeight: "600 !important",
    },
  },
});

// Enhanced Styled Components
const EnhancedDatePickerWrapper = styled(Box)(({ theme }) => ({
  "& .MuiDatePicker-root": {
    "& .MuiPickersLayout-root": {
      backgroundColor: "var(--md-sys-color-surface) !important",
      borderRadius: "4px !important",
      boxShadow: "var(--md-sys-elevation-3) !important",
      border: "1px solid var(--md-sys-color-outline-variant) !important",
      overflow: "hidden !important",
    },
    "& .MuiPickersLayout-contentWrapper": {
      padding: "16px !important",
    },
    "& .MuiDayCalendar-root": {
      "& .MuiPickersDay-root": {
        borderRadius: "4px !important",
        margin: "2px !important",
        fontSize: "14px !important",
        fontWeight: "500 !important",
        "&:hover": {
          backgroundColor: "var(--md-sys-color-primary-container) !important",
          color: "var(--md-sys-color-on-primary-container) !important",
        },
        "&.Mui-selected": {
          backgroundColor: "var(--md-sys-color-primary) !important",
          color: "var(--md-sys-color-on-primary) !important",
          "&:hover": {
            backgroundColor: "var(--md-sys-color-primary) !important",
          },
        },
        "&.MuiPickersDay-today": {
          border: "2px solid var(--md-sys-color-primary) !important",
          fontWeight: "600 !important",
        },
        "&.MuiPickersDay-outsideMonth": {
          color: "var(--md-sys-color-on-surface-variant) !important",
        },
      },
      "& .MuiPickersCalendarHeader-root": {
        padding: "8px 16px !important",
        "& .MuiPickersCalendarHeader-label": {
          fontSize: "16px !important",
          fontWeight: "600 !important",
          color: "var(--md-sys-color-on-surface) !important",
        },
      },
    },
  },
}));

const EnhancedTimePickerWrapper = styled(Box)(({ theme }) => ({
  "& .MuiTimePicker-root": {
    "& .MuiPickersLayout-root": {
      backgroundColor: "var(--md-sys-color-surface) !important",
      borderRadius: "4px !important",
      boxShadow: "var(--md-sys-elevation-3) !important",
      border: "1px solid var(--md-sys-color-outline-variant) !important",
      overflow: "hidden !important",
    },
    "& .MuiPickersLayout-contentWrapper": {
      padding: "16px !important",
    },
    "& .MuiClock-root": {
      "& .MuiClockNumber-root": {
        fontSize: "14px !important",
        fontWeight: "500 !important",
        "&:hover": {
          backgroundColor: "var(--md-sys-color-primary-container) !important",
          color: "var(--md-sys-color-on-primary-container) !important",
        },
      },
      "& .MuiClockPointer-root": {
        backgroundColor: "var(--md-sys-color-primary) !important",
      },
    },
  },
}));

// Create a new QuickFiltersSidebar component for date range pickers
const QuickFiltersSidebar: React.FC<{
  onSelect: (date: Date) => void;
}> = ({ onSelect }) => {
  const getDateSubtract = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date;
  };

  const getStartOfWeek = () => {
    const date = new Date();
    const day = date.getDay();
    date.setDate(date.getDate() - day);
    return date;
  };

  const getEndOfWeek = () => {
    const date = new Date();
    const day = date.getDay();
    date.setDate(date.getDate() - day + 6);
    return date;
  };

  const getLastWeekStart = () => {
    const date = new Date();
    const day = date.getDay();
    date.setDate(date.getDate() - day - 7);
    return date;
  };

  const getLastWeekEnd = () => {
    const date = new Date();
    const day = date.getDay();
    date.setDate(date.getDate() - day - 1);
    return date;
  };

  const getStartOfMonth = () => {
    const date = new Date();
    date.setDate(1);
    return date;
  };

  const getEndOfMonth = () => {
    const date = new Date();
    date.setMonth(date.getMonth() + 1, 0);
    return date;
  };

  const getLastMonthStart = () => {
    const date = new Date();
    date.setMonth(date.getMonth() - 1, 1);
    return date;
  };

  const getLastMonthEnd = () => {
    const date = new Date();
    date.setMonth(date.getMonth(), 0);
    return date;
  };

  const rangeChips = [
    { label: "Last 7 days", value: [getDateSubtract(7), new Date()] },
    { label: "Last 30 days", value: [getDateSubtract(30), new Date()] },
    {
      label: "This Month",
      value: [getStartOfMonth(), getEndOfMonth()],
    },
    {
      label: "Last Month",
      value: [getLastMonthStart(), getLastMonthEnd()],
    },
    {
      label: "This Quarter",
      value: [
        new Date(
          new Date().getFullYear(),
          Math.floor(new Date().getMonth() / 3) * 3,
          1
        ),
        new Date(
          new Date().getFullYear(),
          Math.floor(new Date().getMonth() / 3) * 3 + 3,
          0
        ),
      ],
    },
    { label: "Last 45 Days", value: [getDateSubtract(45), new Date()] },
  ];

  return (
    <Box
      sx={{
        width: 240,
        p: 2,
        borderRight: "1px solid var(--md-sys-color-outline-variant) !important",
        backgroundColor: "var(--md-sys-color-surface-container-lowest) !important",
        borderRadius: "4px 0 0 4px !important",
      }}
    >
      <Typography
        variant="subtitle2"
        sx={{
          mb: 2,
          color: "var(--md-sys-color-on-surface-variant) !important",
          fontWeight: "600 !important",
          fontSize: "0.875rem !important",
          textTransform: "uppercase !important",
        }}
      >
        Quick Filters
      </Typography>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        {rangeChips.map((chip) => (
          <Chip
            key={chip.label}
            label={chip.label}
            size="small"
            variant="outlined"
            onClick={() =>
              onSelect(Array.isArray(chip.value) ? chip.value[0] : chip.value)
            }
            sx={{
              justifyContent: "flex-start !important",
              width: "auto !important",
              borderRadius: "4px !important",
              "&:hover": {
                backgroundColor: "var(--md-sys-color-primary-container) !important",
                color: "var(--md-sys-color-on-primary-container) !important",
              },
            }}
          />
        ))}
      </Box>
    </Box>
  );
};

// Common props interface
interface CommonDatePickerProps {
  label?: string;
  helperText?: string;
  error?: boolean;
  errorMessage?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  slotProps?: any;
  onBlur?: () => void;
}

// Date Picker Props
export interface DatePickerProps extends CommonDatePickerProps {
  value: Date | null;
  onChange: (value: Date | null) => void;
  minDate?: Date;
  maxDate?: Date;
  views?: Array<"year" | "month" | "day">;
  format?: string;
}

// Date Time Picker Props
export interface DateTimePickerProps extends CommonDatePickerProps {
  value: Date | null;
  onChange: (value: Date | null) => void;
  minDateTime?: Date;
  maxDateTime?: Date;
  minDate?: Date;
  maxDate?: Date;
  format?: string;
  showActionButtons?: boolean;
  views?: Array<"year" | "month" | "day" | "hours" | "minutes">;
}

// Date Time Seconds Picker Props
export interface DateTimeSecondsPickerProps extends CommonDatePickerProps {
  value: Date | null;
  onChange: (value: Date | null) => void;
  minDateTime?: Date;
  maxDateTime?: Date;
  format?: string;
  showActionButtons?: boolean;
  views?: Array<"year" | "month" | "day" | "hours" | "minutes" | "seconds">;
}

// Date Range Picker Props
export interface DateRangePickerProps extends CommonDatePickerProps {
  value: [Date | null, Date | null];
  onChange: (value: [Date | null, Date | null]) => void;
  minDate?: Date;
  maxDate?: Date;
  format?: string;
}

// Time Picker Props
export interface TimePickerProps extends CommonDatePickerProps {
  value: Date | null;
  onChange: (value: Date | null) => void;
  format?: string;
  showActionButtons?: boolean;
}

// Static Date Picker Props
export interface StaticDatePickerProps extends CommonDatePickerProps {
  value: Date | null;
  onChange: (value: Date | null) => void;
  minDate?: Date;
  maxDate?: Date;
  displayStaticWrapperAs?: "desktop" | "mobile";
}

// Standardize PaperProps and PopperProps for all picker variants
const commonPaperPopperProps = {
  className: "custom-date-range-popper",
  sx: {
    borderRadius: "4px !important",
    border: "1.5px solid var(--md-sys-color-outline-variant) !important",
    boxShadow: "var(--md-sys-elevation-3) !important",
    backgroundColor: "var(--md-sys-color-surface) !important",
    overflow: "visible !important",
  },
};

// Add a hidden OpenPickerButton component
const HiddenOpenPickerButton = () => null;

// Enhanced DatePicker Component
export const EnhancedDatePicker: React.FC<
  DatePickerProps & {
    showQuickSelection?: boolean;
    showActionButtons?: boolean;
  }
> = ({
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
  format = "dd/MM/yyyy",
  slotProps,
  showQuickSelection = true,
  showActionButtons = true,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [tempValue, setTempValue] = useState<Date | null>(value);

    // Sync tempValue with value prop changes
    useEffect(() => {
      setTempValue(value);
    }, [value]);

    const handleQuickSelect = (date: Date) => {
      if (showActionButtons) {
        setTempValue(date);
      } else {
        onChange(date);
        if (showQuickSelection) {
          setIsOpen(false);
        }
      }
    };

    const handleOK = () => {
      if (tempValue !== null) {
        onChange(tempValue);
      }
      setIsOpen(false);
    };

    const handleCancel = () => {
      setTempValue(value); // Reset to original value
      setIsOpen(false);
    };

    const handleClose = () => {
      setTempValue(value); // Reset to original value
      setIsOpen(false);
    };

    const customSlotProps = useMemo(
      () => ({
        ...slotProps,
        textField: {
          ...slotProps?.textField,
          error,
          required,
          InputProps: {
            className: sizeClasses,
            ...slotProps?.textField?.InputProps,
            onClick: (e: React.MouseEvent<HTMLDivElement>) => {
              if (!disabled) setIsOpen(true);
              if (slotProps?.textField?.InputProps?.onClick) {
                slotProps.textField.InputProps.onClick(e);
              }
            },
            startAdornment: (
              <span
                style={{
                  display: "flex",
                  alignItems: "center",
                  height: "100%",
                  marginRight: 8,
                }}
              >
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
            "& .MuiPickersLayout-root": {
              backgroundColor: "var(--md-sys-color-surface) !important",
              borderRadius: "4px !important",
              boxShadow: "var(--md-sys-elevation-3) !important",
              border: "1px solid var(--md-sys-color-outline-variant) !important",
            },
          },
        },
        day: {
          ...slotProps?.day,
          sx: {
            borderRadius: "4px !important",
            margin: "2px !important",
            fontSize: "14px !important",
            fontWeight: "500 !important",
            "&:hover": {
              backgroundColor: "var(--md-sys-color-primary-container) !important",
              color: "var(--md-sys-color-on-primary-container) !important",
            },
            "&.Mui-selected": {
              backgroundColor: "var(--md-sys-color-primary) !important",
              color: "var(--md-sys-color-on-primary) !important",
            },
            "&.MuiPickersDay-today": {
              border: "2px solid var(--md-sys-color-primary) !important",
              fontWeight: "600 !important",
            },
          },
        },
      }),
      [slotProps, error, required, disabled]
    );

    return (
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <EnhancedDatePickerWrapper>
          <div className="flex flex-col">
            <FormLabel htmlFor={label} helpText={helperText} className="mb-[3px]">
              <RdsTypoGraphy variant="label-large" className="!font-medium" as="h6">{label}</RdsTypoGraphy>
            </FormLabel>
            <MuiDatePicker
              label=""
              value={showActionButtons ? tempValue : value}
              onChange={showActionButtons ? setTempValue : onChange}
              disabled={disabled}
              format={format}
              minDate={minDate}
              maxDate={maxDate}
              open={isOpen}
              onOpen={() => setIsOpen(true)}
              onClose={handleClose}
              views={views || ["year", "month", "day"]}
              slotProps={customSlotProps}
              className={cn("w-full", className)}
              slots={{
                ...slotProps?.slots,
                layout: showActionButtons
                  ? (props: any) => (
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          position: "relative",
                          height: 340,
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            minHeight: 0,
                            alignItems: "flex-start",
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "flex-start",
                              justifyContent: "center",
                            }}
                          >
                            {props.children}
                          </Box>
                        </Box>
                        {/* Sticky Footer Action Bar */}
                        <Box
                          sx={{
                            position: "absolute",
                            left: 0,
                            right: 0,
                            bottom: 0,
                            px: 1,
                            py: 1,
                            borderTop:
                              "1px solid var(--md-sys-color-outline-variant) !important",
                            background: "var(--md-sys-color-surface) !important",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            borderRadius: "0 0 4px 4px !important",
                            zIndex: 2,
                          }}
                        >
                          <Button
                            size="small"
                            onClick={handleCancel}
                            variant="text"
                            sx={{ minWidth: 64 }}
                          >
                            Cancel
                          </Button>
                          <Button
                            size="small"
                            onClick={handleOK}
                            variant="contained"
                            sx={{ minWidth: 64 }}
                          >
                            OK
                          </Button>
                        </Box>
                      </Box>
                    )
                  : undefined,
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
  format = "dd/MM/yyyy",
  slotProps,
  onBlur,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const sizeSx = {
    small: {
      "& .MuiOutlinedInput-root": {
        borderRadius: "4px !important",
        backgroundColor: "var(--md-sys-color-surface-container) !important",
        minHeight: "36px !important",
        "&:hover .MuiOutlinedInput-notchedOutline": {
          borderColor: "var(--md-sys-color-outline) !important",
        },
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
          borderColor: "var(--md-sys-color-primary) !important",
          borderWidth: 2,
        },
        "&.Mui-error .MuiOutlinedInput-notchedOutline": {
          borderColor: "var(--md-sys-color-error) !important",
        },
      },
      "& .MuiInputBase-input": {
        padding: "0.375rem 0.75rem !important",
        fontSize: "14px !important",
      },
      "& .MuiInputAdornment-root": {
        color: "var(--md-sys-color-on-surface-variant) !important",
      },
    },
    medium: {
      "& .MuiOutlinedInput-root": {
        borderRadius: "4px !important",
        backgroundColor: "var(--md-sys-color-surface-container) !important",
        "&:hover .MuiOutlinedInput-notchedOutline": {
          borderColor: "var(--md-sys-color-outline) !important",
        },
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
          borderColor: "var(--md-sys-color-primary) !important",
          borderWidth: 2,
        },
        "&.Mui-error .MuiOutlinedInput-notchedOutline": {
          borderColor: "var(--md-sys-color-error)",
        },
      },
      "& .MuiInputBase-input": {
        padding: "0.75rem 1rem",
        fontSize: "1rem",
      },
      "& .MuiInputAdornment-root": {
        color: "var(--md-sys-color-on-surface-variant)",
      },
    },
    large: {
      "& .MuiOutlinedInput-root": {
        borderRadius: "0.5rem",
        backgroundColor: "var(--md-sys-color-surface-container)",
        "&:hover .MuiOutlinedInput-notchedOutline": {
          borderColor: "var(--md-sys-color-outline)",
        },
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
          borderColor: "var(--md-sys-color-primary)",
          borderWidth: 2,
        },
        "&.Mui-error .MuiOutlinedInput-notchedOutline": {
          borderColor: "var(--md-sys-color-error) !important",
        },
      },
      "& .MuiInputBase-input": {
        padding: "1rem 1.25rem !important",
        fontSize: "1.125rem !important",
      },
      "& .MuiInputAdornment-root": {
        color: "var(--md-sys-color-on-surface-variant) !important",
      },
    },
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <div className="flex flex-col ">
        {label && <FormLabel htmlFor={label} className="mb-[3px]" required={required}>
          <RdsTypoGraphy variant="label-large" className="!font-medium" as="h6">{label}</RdsTypoGraphy>
        </FormLabel>}
        <StyledDatePicker
          label=""
          value={value}
          onChange={onChange}
          disabled={disabled}
          format={format}
          minDate={minDate}
          maxDate={maxDate}
          views={views || ["year", "month", "day"]}
          open={isOpen}
          onOpen={() => setIsOpen(true)}
          onClose={() => {
            setIsOpen(false);
            if (onBlur) onBlur();
          }}
          slotProps={{
            textField: {
              error,
              required,
              InputProps: {
                className: sizeClasses,
                onClick: (e: React.MouseEvent<HTMLDivElement>) => {
                  if (!disabled) setIsOpen(true);
                  if (slotProps?.textField?.InputProps?.onClick) {
                    slotProps.textField.InputProps.onClick(e);
                  }
                },
                startAdornment: (
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      marginRight: 8,
                    }}
                  >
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
              ...slotProps?.textField,
            },
            ...slotProps,
            PaperProps: {
              className:
                "border border-[--md-sys-color-outline-variant] shadow-elevation-3 rounded-xl bg-[--md-sys-color-surface] !important",
              sx: sizeSx,
            },
          }}
          className={cn("w-full", className)}
          slots={{
            ...slotProps?.slots,
            openPickerButton: HiddenOpenPickerButton,
          }}
        />
        {helperText && (
          <div className={cn(
            "mt-1 text-xs",
            error ? "text-[--md-sys-color-error]" : "text-[--md-sys-color-on-surface-variant]"
          )}>
            {helperText}
          </div>
        )}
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
  errorMessage,
  disabled = false,
  required = false,
  className,
  minDateTime,
  maxDateTime,
  format = "dd/MM/yyyy hh:mm a",
  views,
  slotProps,
  showActionButtons = true,
  onBlur,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tempValue, setTempValue] = useState<Date | null>(value);
  const [isTouched, setIsTouched] = useState(false);

  // Sync tempValue with value prop changes
  useEffect(() => {
    setTempValue(value);
  }, [value]);

  const handleQuickSelect = (date: Date) => {
    if (showActionButtons) {
      setTempValue(date);
    } else {
      onChange(date);
    }
  };

  const handleClear = () => {
    if (showActionButtons) {
      setTempValue(null);
    } else {
      onChange(null);
    }
  };

  const handleNow = () => {
    const now = new Date();
    if (showActionButtons) {
      setTempValue(now);
    } else {
      onChange(now);
    }
  };

  const handleOK = () => {
    onChange(tempValue);
    setIsOpen(false);
  };

  const handleCancel = () => {
    setTempValue(value); // Reset to original value
    setIsOpen(false);
  };

  const handleClose = () => {
    setTempValue(value); // Reset to original value
    setIsOpen(false);
    if (onBlur) onBlur();
  };

  const customSlotProps = useMemo(
    () => ({
      ...slotProps,
      textField: {
        ...slotProps?.textField,
        error,
        required,
        InputProps: {
          className: sizeClasses,
          ...slotProps?.textField?.InputProps,
          onClick: (e: React.MouseEvent<HTMLDivElement>) => {
            if (!disabled) setIsOpen(true);
            if (slotProps?.textField?.InputProps?.onClick) {
              slotProps.textField.InputProps.onClick(e);
            }
          },
          startAdornment: (
            <span
              style={{ display: "flex", alignItems: "center", marginRight: 8 }}
            >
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
          "& .MuiPickersLayout-root": {
            backgroundColor: "var(--md-sys-color-surface) !important",
            borderRadius: "4px !important",
            boxShadow: "var(--md-sys-elevation-3) !important",
            border: "1px solid var(--md-sys-color-outline-variant) !important",
          },
        },
      },
    }),
    [slotProps, error, required, disabled]
  );

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <EnhancedDatePickerWrapper>
        <div className="flex flex-col ">
          <FormLabel htmlFor={label} className="mb-[3px]" required={required}>
            <RdsTypoGraphy variant="label-large" className="!font-medium" as="h6">{label}</RdsTypoGraphy>
          </FormLabel>
                    <StyledDateTimePicker
            label=""
            value={showActionButtons ? tempValue : value}
            onChange={showActionButtons ? setTempValue : onChange}
            disabled={disabled}
            format={format}
            minDateTime={minDateTime}
            maxDateTime={maxDateTime}
            views={views || ["year", "month", "day", "hours", "minutes"]}
            open={isOpen}
            onOpen={() => setIsOpen(true)}
            onClose={handleClose}
            slotProps={customSlotProps}
            className={cn("w-full", className)}
            timeSteps={{ minutes: 1, seconds: 1 }}
            slots={{
              ...slotProps?.slots,
              layout: showActionButtons
                ? (props: any) => {
                    // Find the calendar and time picker children
                    const calendar = Array.isArray(props.children)
                      ? props.children[0]
                      : props.children;
                    const time = Array.isArray(props.children)
                      ? props.children[1]
                      : null;
                    return (
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          position: "relative",
                          height: 340,
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            minHeight: 0,
                            alignItems: "flex-start",
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "flex-start",
                              justifyContent: "center",
                            }}
                          >
                            {calendar}
                          </Box>
                        </Box>
                        {/* Sticky Footer Action Bar */}
                        <Box
                          sx={{
                            position: "absolute",
                            left: 0,
                            right: 0,
                            bottom: 0,
                            px: 1,
                            py: 1,
                            borderTop:
                              "1px solid var(--md-sys-color-outline-variant) !important",
                            background: "var(--md-sys-color-surface) !important",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            borderRadius: "0 0 4px 4px !important",
                            zIndex: 2,
                          }}
                        >
                          <Button
                            size="small"
                            onClick={handleCancel}
                            variant="text"
                            sx={{ minWidth: 64 }}
                          >
                            Cancel
                          </Button>
                          <Button
                            size="small"
                            onClick={handleOK}
                            variant="contained"
                            sx={{ minWidth: 64 }}
                          >
                            OK
                          </Button>
                        </Box>
                      </Box>
                    );
                  }
                : undefined,
              openPickerButton: HiddenOpenPickerButton,
            }}
          />
          {helperText && (
            <div className={cn(
              "mt-1 text-xs",
              error ? "text-[--md-sys-color-error]" : "text-[--md-sys-color-on-surface-variant]"
            )}>
              {helperText}
            </div>
          )}
        </div>
      </EnhancedDatePickerWrapper>
    </LocalizationProvider>
  );
};

// Date Time Seconds Picker Component
export const DateTimeSecondsPicker: React.FC<DateTimeSecondsPickerProps> = ({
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
  format = "dd/MM/yyyy hh:mm:ss a",
  views,
  slotProps,
  showActionButtons = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tempValue, setTempValue] = useState<Date | null>(value);

  // Sync tempValue with value prop changes
  useEffect(() => {
    setTempValue(value);
  }, [value]);

  const handleQuickSelect = (date: Date) => {
    if (showActionButtons) {
      setTempValue(date);
    } else {
      onChange(date);
    }
  };

  const handleClear = () => {
    if (showActionButtons) {
      setTempValue(null);
    } else {
      onChange(null);
    }
  };

  const handleNow = () => {
    const now = new Date();
    if (showActionButtons) {
      setTempValue(now);
    } else {
      onChange(now);
    }
  };

  const handleOK = () => {
    onChange(tempValue);
    setIsOpen(false);
  };

  const handleCancel = () => {
    setTempValue(value); // Reset to original value
    setIsOpen(false);
  };

  const handleClose = () => {
    setTempValue(value); // Reset to original value
    setIsOpen(false);
  };

  const customSlotProps = useMemo(
    () => ({
      ...slotProps,
      textField: {
        ...slotProps?.textField,
        error,
        required,
        InputProps: {
          className: sizeClasses,
          ...slotProps?.textField?.InputProps,
          onClick: (e: React.MouseEvent<HTMLDivElement>) => {
            if (!disabled) setIsOpen(true);
            if (slotProps?.textField?.InputProps?.onClick) {
              slotProps.textField.InputProps.onClick(e);
            }
          },
          startAdornment: (
            <span
              style={{ display: "flex", alignItems: "center", marginRight: 8 }}
            >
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
          "& .MuiPickersLayout-root": {
            backgroundColor: "var(--md-sys-color-surface) !important",
            borderRadius: "4px !important",
            boxShadow: "var(--md-sys-elevation-3) !important",
            border: "1px solid var(--md-sys-color-outline-variant) !important",
          },
        },
      },
    }),
    [slotProps, error, required, disabled]
  );

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <EnhancedDatePickerWrapper>
        <div className="flex flex-col ">
          <FormLabel htmlFor={label} helpText={helperText} className="mb-[3px]">
            <RdsTypoGraphy variant="label-large" className="!font-medium" as="h6">{label}</RdsTypoGraphy>
          </FormLabel>
                    <StyledDateTimePicker
            label=""
            value={showActionButtons ? tempValue : value}
            onChange={showActionButtons ? setTempValue : onChange}
            disabled={disabled}
            format={format}
            minDateTime={minDateTime}
            maxDateTime={maxDateTime}
            views={views || ["year", "month", "day", "hours", "minutes", "seconds"]}
            open={isOpen}
            onOpen={() => setIsOpen(true)}
            onClose={handleClose}
            slotProps={customSlotProps}
            className={cn("w-full", className)}
            timeSteps={{ minutes: 1, seconds: 1 }}
            slots={{
              ...slotProps?.slots,
              layout: showActionButtons
                ? (props: any) => {
                    // Find the calendar and time picker children
                    const calendar = Array.isArray(props.children)
                      ? props.children[0]
                      : props.children;
                    const time = Array.isArray(props.children)
                      ? props.children[1]
                      : null;
                    return (
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          position: "relative",
                          height: 380, // Increased height to accommodate seconds
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            minHeight: 0,
                            alignItems: "flex-start",
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "flex-start",
                              justifyContent: "center",
                            }}
                          >
                            {calendar}
                          </Box>
                        </Box>
                        {/* Sticky Footer Action Bar */}
                        <Box
                          sx={{
                            position: "absolute",
                            left: 0,
                            right: 0,
                            bottom: 0,
                            px: 1,
                            py: 1,
                            borderTop:
                              "1px solid var(--md-sys-color-outline-variant) !important",
                            background: "var(--md-sys-color-surface) !important",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            borderRadius: "0 0 4px 4px !important",
                            zIndex: 2,
                          }}
                        >
                          <Button
                            size="small"
                            onClick={handleCancel}
                            variant="text"
                            sx={{ minWidth: 64 }}
                          >
                            Cancel
                          </Button>
                          <Button
                            size="small"
                            onClick={handleOK}
                            variant="contained"
                            sx={{ minWidth: 64 }}
                          >
                            OK
                          </Button>
                        </Box>
                      </Box>
                    );
                  }
                : undefined,
              openPickerButton: HiddenOpenPickerButton,
            }}
          />
        </div>
      </EnhancedDatePickerWrapper>
    </LocalizationProvider>
  );
};

// Date Range Picker Component
export const EnhancedDateRangePicker: React.FC<
  DateRangePickerProps & {
    showQuickSelection?: boolean;
    showActionButtons?: boolean;
  }
> = ({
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
  format = "dd/MM/yyyy",
  slotProps,
  showQuickSelection = true,
  showActionButtons = true,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [tempValue, setTempValue] = useState<[Date | null, Date | null]>(value);

    // Sync tempValue with value prop changes
    useEffect(() => {
      setTempValue(value);
    }, [value]);

    const getDateSubtract = (days: number) => {
      const date = new Date();
      date.setDate(date.getDate() - days);
      return date;
    };

    const getStartOfWeek = () => {
      const date = new Date();
      const day = date.getDay();
      date.setDate(date.getDate() - day);
      return date;
    };

    const getEndOfWeek = () => {
      const date = new Date();
      const day = date.getDay();
      date.setDate(date.getDate() - day + 6);
      return date;
    };

    const getLastWeekStart = () => {
      const date = new Date();
      const day = date.getDay();
      date.setDate(date.getDate() - day - 7);
      return date;
    };

    const getLastWeekEnd = () => {
      const date = new Date();
      const day = date.getDay();
      date.setDate(date.getDate() - day - 1);
      return date;
    };

    const getStartOfMonth = () => {
      const date = new Date();
      date.setDate(1);
      return date;
    };

    const getEndOfMonth = () => {
      const date = new Date();
      date.setMonth(date.getMonth() + 1, 0);
      return date;
    };

    const handleQuickSelect = (date: Date) => {
      // For range selection, use the selected date as start and add 7 days as end
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 7);
      if (showActionButtons) {
        setTempValue([date, endDate]);
      } else {
        onChange([date, endDate]);
        if (showQuickSelection) {
          setIsOpen(false);
        }
      }
    };

    const handleClear = () => {
      if (showActionButtons) {
        setTempValue([null, null]);
      } else {
        onChange([null, null]);
      }
    };

    const handleThisWeek = () => {
      const startOfWeek = new Date();
      const day = startOfWeek.getDay();
      startOfWeek.setDate(startOfWeek.getDate() - day);

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(endOfWeek.getDate() + 6);

      if (showActionButtons) {
        setTempValue([startOfWeek, endOfWeek]);
      } else {
        onChange([startOfWeek, endOfWeek]);
      }
    };

    const handleOK = () => {
      onChange(tempValue);
      setIsOpen(false);
    };

    const handleCancel = () => {
      setTempValue(value); // Reset to original value
      setIsOpen(false);
    };

    const handleClose = () => {
      setTempValue(value); // Reset to original value
      setIsOpen(false);
    };

    const customSlotProps = useMemo(
      () => ({
        ...slotProps,
        textField: {
          ...slotProps?.textField,
          error,
          required,
          InputProps: {
            className: sizeClasses,
            ...slotProps?.textField?.InputProps,
            onClick: (e: React.MouseEvent<HTMLDivElement>) => {
              if (!disabled) setIsOpen(true);
              if (slotProps?.textField?.InputProps?.onClick) {
                slotProps.textField.InputProps.onClick(e);
              }
            },
            startAdornment: (
              <span
                style={{ display: "flex", alignItems: "center", marginRight: 8 }}
              >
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
            "& .MuiPickersLayout-root": {
              backgroundColor: "var(--md-sys-color-surface) !important",
              borderRadius: "4px !important",
              boxShadow: "var(--md-sys-elevation-3) !important",
              border: "1px solid var(--md-sys-color-outline-variant) !important",
            },
          },
        },
        day: {
          ...slotProps?.day,
          sx: {
            borderRadius: "4px !important",
            margin: "2px !important",
            fontSize: "14px !important",
            fontWeight: 500,
            "&:hover": {
              backgroundColor: "var(--md-sys-color-primary-container) !important",
              color: "var(--md-sys-color-on-primary-container) !important",
            },
            "&.Mui-selected": {
              backgroundColor: "var(--md-sys-color-primary) !important",
              color: "var(--md-sys-color-on-primary) !important",
            },
            "&.MuiPickersDay-today": {
              border: "2px solid var(--md-sys-color-primary) !important",
              fontWeight: 600,
            },
          },
        },
      }),
      [slotProps, error, required, disabled]
    );

    return (
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <div className="flex flex-col">
          <FormLabel htmlFor={label} helpText={helperText} className="mb-[3px]">
            <RdsTypoGraphy variant="label-large" className="!font-medium" as="h6">{label}</RdsTypoGraphy>
          </FormLabel>
                    <MuiDateRangePicker
            calendars={1}
            localeText={{ start: "Start date", end: "End date" }}
            value={showActionButtons ? tempValue : value}
            onChange={showActionButtons ? setTempValue : onChange}
            disabled={disabled}
            format={format}
            minDate={minDate}
            maxDate={maxDate}
            open={isOpen}
            onOpen={() => setIsOpen(true)}
            onClose={handleClose}
            slotProps={customSlotProps}
            className={cn("w-full", className)}
            slots={{
              ...slotProps?.slots,
              layout: showActionButtons
                ? (props: any) => (
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        position: "relative",
                        height: 420,
                        minWidth: 420,
                      }}
                    >
                      <Box sx={{ display: "flex", flex: 1, minHeight: 0 }}>
                        {/* Calendar (left) */}
                        <Box sx={{ flex: 1, p: 2, minWidth: 0 }}>
                          {props.children}
                        </Box>
                        {/* Divider */}
                        <Divider
                          orientation="vertical"
                          flexItem
                          sx={{
                            mx: 0,
                            my: 2,
                            borderColor: "var(--md-sys-color-outline-variant) !important",
                          }}
                        />
                        {/* Quick Filters Sidebar (right) */}
                        <Box
                          sx={{
                            width: 160,
                            p: 2,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "baseline",
                            gap: 1,
                          }}
                        >
                          <Typography
                            variant="caption"
                            sx={{
                              mb: 1,
                              color: "var(--md-sys-color-on-surface-variant) !important",
                              fontWeight: 600,
                              textTransform: "uppercase !important",
                            }}
                          >
                            Quick Filters
                          </Typography>
                          {[
                            {
                              label: "This Week",
                              value: [getStartOfWeek(), getEndOfWeek()],
                            },
                            {
                              label: "Last Week",
                              value: [getLastWeekStart(), getLastWeekEnd()],
                            },
                            {
                              label: "Last 7 Days",
                              value: [getDateSubtract(6), new Date()],
                            },
                            {
                              label: "Current Month",
                              value: [getStartOfMonth(), getEndOfMonth()],
                            },
                            {
                              label: "Last 45 Days",
                              value: [getDateSubtract(45), new Date()],
                            },
                          ].map((chip) => (
                            <Button
                              key={chip.label}
                              variant="outlined"
                              size="small"
                              sx={{
                                justifyContent: "flex-start",
                                borderRadius: 2,
                                textTransform: "none",
                                fontWeight: 500,
                                width: "auto",
                              }}
                              onClick={() => setTempValue(chip.value as [Date, Date])}
                            >
                              {chip.label}
                            </Button>
                          ))}
                          <Button
                            variant="contained"
                            size="small"
                            sx={{
                              mt: 1,
                              color: "var(--md-sys-color-error)",
                              fontWeight: 500,
                            }}
                            onClick={() => setTempValue([null, null])}
                          >
                            Reset
                          </Button>
                        </Box>
                      </Box>
                      {/* Sticky Footer Action Bar */}
                      <Box
                        sx={{
                          position: "absolute",
                          left: 0,
                          right: 0,
                          bottom: 0,
                          p: 2,
                          borderTop:
                            "1px solid var(--md-sys-color-outline-variant) !important",
                          background: "var(--md-sys-color-surface) !important",
                          display: "flex",
                          justifyContent: "space-between",
                          borderRadius: "0 0 4px 4px !important",
                          zIndex: 2,
                        }}
                      >
                        <Button
                          size="small"
                          onClick={() => setTempValue([null, null])}
                          variant="outlined"
                          startIcon={<Clear />}
                        >
                          Clear
                        </Button>
                        <Button
                          size="small"
                          onClick={handleOK}
                          variant="contained"
                          startIcon={<Check />}
                        >
                          Apply
                        </Button>
                      </Box>
                    </Box>
                  )
                : undefined,
              openPickerButton: HiddenOpenPickerButton,
            }}
          />
        </div>
      </LocalizationProvider>
    );
  };

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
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
  format = "dd/MM/yyyy",
  slotProps,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <div className="flex flex-col">
        <FormLabel htmlFor={label} helpText={helperText} className="mb-[3px]">
          <RdsTypoGraphy variant="label-large" className="!font-medium" as="h6">{label}</RdsTypoGraphy>
        </FormLabel>
        <StyledDateRangePicker
          localeText={{ start: "Start date", end: "End date" }}
          value={value}
          onChange={onChange}
          disabled={disabled}
          format={format}
          minDate={minDate}
          maxDate={maxDate}
          open={isOpen}
          onOpen={() => setIsOpen(true)}
          onClose={() => setIsOpen(false)}
          slotProps={{
            textField: {
              error,
              required,
              InputProps: {
                className: "h-9 !text-[14px] px-2 !pl-2 !pr-2",
                onClick: (e: React.MouseEvent<HTMLDivElement>) => {
                  if (!disabled) setIsOpen(true);
                  if (slotProps?.textField?.InputProps?.onClick) {
                    slotProps.textField.InputProps.onClick(e);
                  }
                },
                startAdornment: (
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      marginRight: 8,
                    }}
                  >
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
              ...slotProps?.textField,
            },
            ...slotProps,
            PaperProps: {
              className:
                "border border-[--md-sys-color-outline-variant] shadow-elevation-3 rounded-xl bg-[--md-sys-color-surface] !important",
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
  format = "dd/MM/yyyy hh:mm a",
  slotProps,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <div className="flex flex-col">
        <FormLabel htmlFor={label} helpText={helperText} className="mb-[3px]">
          <RdsTypoGraphy variant="label-large" className="!font-medium" as="h6">{label}</RdsTypoGraphy>
        </FormLabel>
        <StyledDateTimeRangePicker
          localeText={{ start: "Start date & time", end: "End date & time" }}
          value={value}
          onChange={onChange}
          disabled={disabled}
          format={format}
          minDate={minDate}
          maxDate={maxDate}
          open={isOpen}
          onOpen={() => setIsOpen(true)}
          onClose={() => setIsOpen(false)}
          slotProps={{
            textField: {
              error,
              required,
              InputProps: {
                className: sizeClasses,
                onClick: (e: React.MouseEvent<HTMLDivElement>) => {
                  if (!disabled) setIsOpen(true);
                  if (slotProps?.textField?.InputProps?.onClick) {
                    slotProps.textField.InputProps.onClick(e);
                  }
                },
                startAdornment: (
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      marginRight: 8,
                    }}
                  >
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
              ...slotProps?.textField,
            },
            ...slotProps,
            PaperProps: {
              className:
                "border border-[--md-sys-color-outline-variant] shadow-elevation-3 rounded-xl bg-[--md-sys-color-surface] !important",
            },
            clock: {
              ...slotProps?.clock,
              minutesStep: 1,
              step: 1,
            },
            timePicker: {
              ...slotProps?.timePicker,
              minutesStep: 1,
              step: 1,
            },
          }}
          className={cn("w-full", className)}
          timeSteps={{ minutes: 1, seconds: 1 }}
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
  format = "hh:mm a",
  slotProps,
  showActionButtons = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [ampm, setAmpm] = useState(format === "hh:mm a");
  const [tempValue, setTempValue] = useState<Date | null>(value);

  // Sync tempValue with value prop changes
  useEffect(() => {
    setTempValue(value);
  }, [value]);

  const handleOK = () => {
    onChange(tempValue);
    setIsOpen(false);
  };

  const handleCancel = () => {
    setTempValue(value); // Reset to original value
    setIsOpen(false);
  };

  const handleClose = () => {
    setTempValue(value); // Reset to original value
    setIsOpen(false);
  };

  const customSlotProps = useMemo(
    () => ({
      ...slotProps,
      textField: {
        ...slotProps?.textField,
        error,
        required,
        InputProps: {
          className: sizeClasses,
          ...slotProps?.textField?.InputProps,
          onClick: (e: React.MouseEvent<HTMLDivElement>) => {
            if (!disabled) setIsOpen(true);
            if (slotProps?.textField?.InputProps?.onClick) {
              slotProps.textField.InputProps.onClick(e);
            }
          },
          startAdornment: (
            <span
              style={{ display: "flex", alignItems: "center", marginRight: 8 }}
            >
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
          "& .MuiPickersLayout-root": {
            backgroundColor: "var(--md-sys-color-surface) !important",
            borderRadius: "4px !important",
            boxShadow: "var(--md-sys-elevation-3) !important",
            border: "1px solid var(--md-sys-color-outline-variant) !important",
          },
        },
      },
      clock: {
        ...slotProps?.clock,
        minutesStep: 1,
        step: 1,
      },
      timePicker: {
        ...slotProps?.timePicker,
        minutesStep: 1,
        step: 1,
      },
    }),
    [slotProps, error, required, disabled]
  );

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <EnhancedTimePickerWrapper style={{ maxWidth: 240 }}>
        <div className="flex flex-col">
          <FormLabel htmlFor={label} helpText={helperText} className="mb-[3px]">
            <RdsTypoGraphy variant="label-large" className="!font-medium" as="h6">{label}</RdsTypoGraphy>
          </FormLabel>
                    <MuiTimePicker
            label=""
            value={showActionButtons ? tempValue : value}
            onChange={showActionButtons ? setTempValue : onChange}
            disabled={disabled}
            format={ampm ? "hh:mm a" : "HH:mm"}
            ampm={ampm}
            open={isOpen}
            onOpen={() => setIsOpen(true)}
            onClose={handleClose}
            slotProps={customSlotProps}
            className={cn("w-full", className)}
            timeSteps={{ minutes: 1, seconds: 1 }}
            slots={{
              ...slotProps?.slots,
              layout: showActionButtons
                ? (props: any) => (
                    <Box sx={{ position: "relative" }}>
                      {props.children}
                      {/* Sticky Footer Action Bar */}
                      <Box
                        sx={{
                          position: "absolute",
                          left: 0,
                          right: 0,
                          bottom: 0,
                          px: 1,
                          py: 1,
                          borderTop:
                            "1px solid var(--md-sys-color-outline-variant) !important",
                          background: "var(--md-sys-color-surface) !important",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          borderRadius: "0 0 4px 4px !important",
                          zIndex: 2,
                        }}
                      >
                        <Button
                          size="small"
                          onClick={handleCancel}
                          variant="text"
                          sx={{ minWidth: 64 }}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="small"
                          onClick={handleOK}
                          variant="contained"
                          sx={{ minWidth: 64 }}
                        >
                          OK
                        </Button>
                      </Box>
                    </Box>
                  )
                : undefined,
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
  displayStaticWrapperAs = "desktop",
  slotProps,
}) => {
  const sizeSx = {
    small: {
      "& .MuiPickersDay-root": {
        fontSize: "0.875rem",
        height: "32px",
        width: "32px",
      },
    },
    medium: {
      "& .MuiPickersDay-root": {
        fontSize: "1rem",
        height: "36px",
        width: "36px",
      },
    },
    large: {
      "& .MuiPickersDay-root": {
        fontSize: "1.125rem",
        height: "40px",
        width: "40px",
      },
    },
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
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
            className:
              "border border-[--md-sys-color-outline-variant] shadow-elevation-3 rounded-xl bg-[--md-sys-color-surface] !important",
            sx: sizeSx,
          },
        }}
        className={cn("w-full", className)}
      />
    </LocalizationProvider>
  );
};

export const BasicPickersMD3: React.FC<{
  dateValue: Date | null;
  onDateChange: (v: Date | null) => void;
  timeValue: Date | null;
  onTimeChange: (v: Date | null) => void;
  dateTimeValue: Date | null;
  onDateTimeChange: (v: Date | null) => void;
}> = ({
  dateValue,
  onDateChange,
  timeValue,
  onTimeChange,
  dateTimeValue,
  onDateTimeChange,
}) => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <DatePicker
        label="Date Picker"
        value={dateValue}
        onChange={onDateChange}
        helperText="Select a date"
      />
      <TimePicker
        label="Time Picker"
        value={timeValue}
        onChange={onTimeChange}
        helperText="Select a time"
      />
      <DateTimePicker
        label="Date & Time Picker"
        value={dateTimeValue}
        onChange={onDateTimeChange}
        helperText="Select date & time"
      />
    </div>
  );

export const AdvancedPickersMD3: React.FC<{
  dateRangeValue: [Date | null, Date | null];
  onDateRangeChange: (v: [Date | null, Date | null]) => void;
  dateTimeRangeValue: [Date | null, Date | null];
  onDateTimeRangeChange: (v: [Date | null, Date | null]) => void;
}> = ({
  dateRangeValue,
  onDateRangeChange,
  dateTimeRangeValue,
  onDateTimeRangeChange,
}) => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <EnhancedDateRangePicker
        label="Date Range Picker"
        value={dateRangeValue}
        onChange={onDateRangeChange}
        helperText="Select a date range"
      />
      <DateTimeRangePicker
        label="Date & Time Range Picker"
        value={dateTimeRangeValue}
        onChange={onDateTimeRangeChange}
        helperText="Select date & time range"
      />
    </div>
  );

export const ErrorVariantsMD3: React.FC<{
  errorDate: Date | null;
  onErrorDateChange: (v: Date | null) => void;
}> = ({ errorDate, onErrorDateChange }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
    <div>
      <EnhancedDatePicker
        label="Default State"
        value={errorDate}
        onChange={onErrorDateChange}
        helperText="Default state"
      />
    </div>
    <div>
      <EnhancedDatePicker
        label="Error State"
        value={errorDate}
        onChange={onErrorDateChange}
        helperText="Invalid date selected"
        error
      />
    </div>
    <div>
      <EnhancedDatePicker
        label="Disabled State"
        value={errorDate}
        onChange={onErrorDateChange}
        helperText="This picker is disabled"
        disabled
      />
    </div>
  </div>
);

export const StaticPickersMD3: React.FC<{
  staticDate: Date | null;
  onStaticDateChange: (v: Date | null) => void;
}> = ({ staticDate, onStaticDateChange }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <StaticDatePicker value={staticDate} onChange={onStaticDateChange} />
  </div>
);

export const LoyaltyUseCasesMD3: React.FC<{
  birthDate: Date | null;
  onBirthDateChange: (v: Date | null) => void;
  anniversaryDate: Date | null;
  onAnniversaryDateChange: (v: Date | null) => void;
  campaignRange: [Date | null, Date | null];
  onCampaignRangeChange: (v: [Date | null, Date | null]) => void;
  dailyCutoff: Date | null;
  onDailyCutoffChange: (v: Date | null) => void;
  rewardAvailable: Date | null;
  onRewardAvailableChange: (v: Date | null) => void;
  rewardExpires: Date | null;
  onRewardExpiresChange: (v: Date | null) => void;
}> = ({
  birthDate,
  onBirthDateChange,
  anniversaryDate,
  onAnniversaryDateChange,
  campaignRange,
  onCampaignRangeChange,
  dailyCutoff,
  onDailyCutoffChange,
  rewardAvailable,
  onRewardAvailableChange,
  rewardExpires,
  onRewardExpiresChange,
}) => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Member Registration */}
      <div className="p-4 rounded border border-[--md-sys-color-outline-variant]">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 bg-[--md-sys-color-primary] rounded-full" />
          <h4 className="font-medium text-[--md-sys-color-on-surface]">
            Member Registration
          </h4>
        </div>
        <div className="space-y-4">
          <EnhancedDatePicker
            label="Birth Date"
            value={birthDate}
            onChange={onBirthDateChange}
            helperText="For birthday rewards"
          />
          <EnhancedDatePicker
            label="Anniversary Date"
            value={anniversaryDate}
            onChange={onAnniversaryDateChange}
            helperText="For loyalty milestones"
          />
        </div>
        <p className="bg-[--md-sys-color-surface] p-2 rounded mt-3 text-xs text-[--md-sys-color-on-surface-variant]">
          Capture important dates for personalized rewards and anniversary
          celebrations.
        </p>
      </div>
      {/* Campaign Management */}
      <div className="p-4 rounded border border-[--md-sys-color-outline-variant]">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 bg-[--md-sys-color-secondary] rounded-full" />
          <h4 className="font-medium text-[--md-sys-color-on-surface]">
            Campaign Management
          </h4>
        </div>
        <div className="space-y-4">
          <EnhancedDateRangePicker
            label="Campaign Period"
            value={campaignRange}
            onChange={onCampaignRangeChange}
            helperText="Start and end dates"
          />
          <TimePicker
            label="Daily Cutoff"
            value={dailyCutoff}
            onChange={onDailyCutoffChange}
            helperText="When daily limits reset"
          />
        </div>
        <p className="bg-[--md-sys-color-surface] p-2 rounded mt-3 text-xs text-[--md-sys-color-on-surface-variant]">
          Set campaign durations and daily limits for point earning and
          redemption.
        </p>
      </div>
      {/* Reward Scheduling */}
      <div className="p-4 rounded border border-[--md-sys-color-outline-variant]">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 bg-[--md-sys-color-error] rounded-full" />
          <h4 className="font-medium text-[--md-sys-color-on-surface]">
            Reward Scheduling
          </h4>
        </div>
        <div className="space-y-4">
          <DateTimePicker
            label="Reward Available"
            value={rewardAvailable}
            onChange={onRewardAvailableChange}
            helperText="When reward unlocks"
          />
          <DateTimePicker
            label="Reward Expires"
            value={rewardExpires}
            onChange={onRewardExpiresChange}
            helperText="When reward expires"
          />
        </div>
        <p className="bg-[--md-sys-color-surface] p-2 rounded mt-3 text-xs text-[--md-sys-color-on-surface-variant]">
          Schedule reward availability and expiration for time-sensitive
          promotions.
        </p>
      </div>
    </div>
  );

export const SizeVariantsMD3: React.FC<{
  dateValue: Date | null;
  onDateChange: (v: Date | null) => void;
  timeValue: Date | null;
  onTimeChange: (v: Date | null) => void;
  dateTimeValue: Date | null;
  onDateTimeChange: (v: Date | null) => void;
}> = ({
  dateValue,
  onDateChange,
  timeValue,
  onTimeChange,
  dateTimeValue,
  onDateTimeChange,
}) => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div>
        <h4 className="font-semibold mb-2 text-[--md-sys-color-on-surface]">
          Small
        </h4>
        <EnhancedDatePicker
          label="Date Picker"
          value={dateValue}
          onChange={onDateChange}
        />
      </div>
      <div>
        <h4 className="font-semibold mb-2 text-[--md-sys-color-on-surface]">
          Medium
        </h4>
        <EnhancedDatePicker
          label="Date Picker"
          value={dateValue}
          onChange={onDateChange}
        />
      </div>
      <div>
        <h4 className="font-semibold mb-2 text-[--md-sys-color-on-surface]">
          Large (Default)
        </h4>
        <EnhancedDatePicker
          label="Date Picker"
          value={dateValue}
          onChange={onDateChange}
        />
      </div>
    </div>
  );

export const DisabledVariantsMD3: React.FC<{
  disabledDate: Date | null;
  onDisabledDateChange: (v: Date | null) => void;
}> = ({ disabledDate, onDisabledDateChange }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <DatePicker
      label="Disabled Date Picker"
      value={disabledDate}
      onChange={onDisabledDateChange}
      disabled
      helperText="This picker is disabled"
    />
  </div>
);

export const LoyaltyDashboardMD3: React.FC<{
  promotionStart: Date | null;
  onPromotionStartChange: (v: Date | null) => void;
  promotionEnd: Date | null;
  onPromotionEndChange: (v: Date | null) => void;
  dailyResetTime: Date | null;
  onDailyResetTimeChange: (v: Date | null) => void;
}> = ({
  promotionStart,
  onPromotionStartChange,
  promotionEnd,
  onPromotionEndChange,
  dailyResetTime,
  onDailyResetTimeChange,
}) => (
    <div className="p-6 rounded border border-[--md-sys-color-outline-variant]">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-lg font-semibold text-[--md-sys-color-on-primary-container]">
          Rewards Calendar
        </h4>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-[--md-sys-color-primary] rounded-full" />
          <span className="text-sm text-[--md-sys-color-on-primary-container]">
            Active Period
          </span>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <DatePicker
            label="Promotion Start"
            value={promotionStart}
            onChange={onPromotionStartChange}
            helperText="Select promotion start date"
          />
          <TimePicker
            label="Daily Reset Time"
            value={dailyResetTime}
            onChange={onDailyResetTimeChange}
            helperText="When points reset daily"
          />
        </div>
        <div className="space-y-3">
          <DatePicker
            label="Promotion End"
            value={promotionEnd}
            onChange={onPromotionEndChange}
            helperText="Select promotion end date"
          />
          <div className="p-3 bg-[--md-sys-color-surface] rounded">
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
        <CustomButton
          variant="filled"
          size="medium"
          leftIcon={<Check className="w-4 h-4" />}
        >
          Activate Promotion
        </CustomButton>
      </div>
    </div>
  );

export const EnhancedTimePicker: React.FC<
  TimePickerProps & {
    showQuickSelection?: boolean;
    showActionButtons?: boolean;
    hourFormat?: 12 | 24;
  }
> = ({
  value,
  onChange,
  label,
  helperText,
  error = false,
  disabled = false,
  required = false,
  className,
  slotProps,
  showActionButtons = true,
  hourFormat = 12,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [ampm, setAmpm] = useState(hourFormat === 12);

    const customSlotProps = useMemo(
      () => ({
        ...slotProps,
        textField: {
          ...slotProps?.textField,
          error,
          required,
          InputProps: {
            className: sizeClasses,
            ...slotProps?.textField?.InputProps,
            onClick: (e: React.MouseEvent<HTMLDivElement>) => {
              if (!disabled) setIsOpen(true);
              if (slotProps?.textField?.InputProps?.onClick) {
                slotProps.textField.InputProps.onClick(e);
              }
            },
            startAdornment: (
              <span
                style={{ display: "flex", alignItems: "center", marginRight: 8 }}
              >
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
            "& .MuiPickersLayout-root": {
              backgroundColor: "var(--md-sys-color-surface)",
              borderRadius: "4px",
              boxShadow: "var(--md-sys-elevation-3)",
              border: "1px solid var(--md-sys-color-outline-variant)",
            },
          },
        },
        clock: {
          ...slotProps?.clock,
          sx: {
            "& .MuiClockNumber-root": {
              fontSize: "14px !important",
              fontWeight: 500,
              "&:hover": {
                backgroundColor: "var(--md-sys-color-primary-container) !important",
                color: "var(--md-sys-color-on-primary-container) !important",
              },
            },
            "& .MuiClockPointer-root": {
              backgroundColor: "var(--md-sys-color-primary) !important",
            },
            "& .MuiMultiSectionDigitalClockSection-item": {
              padding: "4px !important",
              width: "36px !important",
              fontSize: "14px !important",
            },
            "& .MuiButtonBase-root.MuiMenuItem-root": {
              padding: "4px !important",
              width: "36px !important",
              fontSize: "14px !important",
            },
            "& .MuiMultiSectionDigitalClockSection-item.MuiButtonBase-root": {
              padding: "4px !important",
              width: "36px !important",
              fontSize: "14px !important",
            },
          },
        },
        timePicker: {
          ...slotProps?.timePicker,
          minutesStep: 1,
          step: 1,
        },
      }),
      [slotProps, error, required, disabled]
    );

    return (
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <EnhancedTimePickerWrapper style={{ maxWidth: 240 }}>
          <div className="flex flex-col">
            <FormLabel htmlFor={label} helpText={helperText} className="mb-[3px]">
              <RdsTypoGraphy variant="label-large" className="!font-medium" as="h6">{label}</RdsTypoGraphy>
            </FormLabel>
            <MuiTimePicker
              label=""
              value={value}
              onChange={onChange}
              disabled={disabled}
                          format={ampm ? "hh:mm a" : "HH:mm"}
            ampm={ampm}
            open={isOpen}
            onOpen={() => setIsOpen(true)}
            onClose={() => setIsOpen(false)}
            slotProps={customSlotProps}
            className={cn("w-full", className)}
            timeSteps={{ minutes: 1, seconds: 1 }}
            slots={{
                ...slotProps?.slots,
                layout: showActionButtons
                  ? (props: any) => (
                    <Box sx={{ position: "relative" }}>
                      {props.children}
                      {/* Sticky Footer Action Bar */}
                      <Box
                        sx={{
                          position: "absolute",
                          left: 0,
                          right: 0,
                          bottom: 0,
                          px: 1,
                          py: 1,
                          borderTop:
                            "1px solid var(--md-sys-color-outline-variant) !important",
                          background: "var(--md-sys-color-surface) !important",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          borderRadius: "0 0 4px 4px !important",
                          zIndex: 2,
                        }}
                      >
                        <Button
                          onClick={() => setIsOpen(false)}
                          variant="text"
                          sx={{ minWidth: 64 }}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={() => setIsOpen(false)}
                          variant="contained"
                          sx={{ minWidth: 64 }}
                        >
                          OK
                        </Button>
                      </Box>
                    </Box>
                  )
                  : undefined,
                openPickerButton: HiddenOpenPickerButton,
              }}
            />
          </div>
        </EnhancedTimePickerWrapper>
      </LocalizationProvider>
    );
  };

// Enhanced DateTimePicker Component
export const EnhancedDateTimePicker: React.FC<
  DateTimePickerProps & {
    showQuickSelection?: boolean;
    showActionButtons?: boolean;
  }
> = ({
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
  format = "dd/MM/yyyy hh:mm a",
  slotProps,
  showQuickSelection = true,
  showActionButtons = true,
}) => {
    const [isOpen, setIsOpen] = useState(false);

    const customSlotProps = useMemo(
      () => ({
        ...slotProps,
        textField: {
          ...slotProps?.textField,
          error,
          required,
          InputProps: {
            className: sizeClasses,
            ...slotProps?.textField?.InputProps,
            onClick: (e: React.MouseEvent<HTMLDivElement>) => {
              if (!disabled) setIsOpen(true);
              if (slotProps?.textField?.InputProps?.onClick) {
                slotProps.textField.InputProps.onClick(e);
              }
            },
            startAdornment: (
              <span
                style={{ display: "flex", alignItems: "center", marginRight: 8 }}
              >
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
            "& .MuiPickersLayout-root": {
              backgroundColor: "var(--md-sys-color-surface) !important",
              borderRadius: "4px !important",
              boxShadow: "var(--md-sys-elevation-3) !important",
              border: "1px solid var(--md-sys-color-outline-variant) !important",
            },
          },
        },
      }),
      [slotProps, error, required, disabled]
    );

    return (
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <EnhancedDatePickerWrapper>
          <div className="flex flex-col">
            <FormLabel htmlFor={label} helpText={helperText} className="mb-[3px]">
              <RdsTypoGraphy variant="label-large" className="!font-medium" as="h6">{label}</RdsTypoGraphy>
            </FormLabel>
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
            timeSteps={{ minutes: 1, seconds: 1 }}
            slots={{
                ...slotProps?.slots,
                layout: showActionButtons
                  ? (props: any) => {
                    // Find the calendar and time picker children
                    const calendar = Array.isArray(props.children)
                      ? props.children[0]
                      : props.children;
                    const time = Array.isArray(props.children)
                      ? props.children[1]
                      : null;
                    return (
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          position: "relative",
                          width: 420,
                          minWidth: 420,
                          maxWidth: 420,
                          height: 420,
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            minHeight: 0,
                            alignItems: "flex-start",
                          }}
                        >
                          <Box
                            sx={{
                              width: 300,
                              minWidth: 300,
                              maxWidth: 300,
                              p: 2,
                              display: "flex",
                              alignItems: "flex-start",
                              justifyContent: "center",
                            }}
                          >
                            {calendar}
                          </Box>
                          {/* Divider */}
                          <Divider
                            orientation="vertical"
                            flexItem
                            sx={{
                              mx: 0,
                              my: 2,
                              borderColor:
                                "var(--md-sys-color-outline-variant) !important",
                            }}
                          />
                          {/* Time selection (right) */}
                          <Box
                            sx={{
                              width: 120,
                              minWidth: 120,
                              maxWidth: 120,
                              p: 0,
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "flex-start",
                              justifyContent: "flex-start",
                            }}
                          >
                            {time}
                          </Box>
                        </Box>
                        {/* Sticky Footer Action Bar */}
                        <Box
                          sx={{
                            position: "absolute",
                            left: 0,
                            right: 0,
                            bottom: 0,
                            px: 1,
                            py: 1,
                            borderTop:
                              "1px solid var(--md-sys-color-outline-variant) !important",
                            background: "var(--md-sys-color-surface) !important",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            borderRadius: "0 0 4px 4px !important",
                            zIndex: 2,
                          }}
                        >
                          <Button
                            onClick={() => setIsOpen(false)}
                            variant="text"
                            sx={{ minWidth: 64 }}
                          >
                            Cancel
                          </Button>
                          <Button
                            onClick={() => setIsOpen(false)}
                            variant="contained"
                            sx={{ minWidth: 64 }}
                          >
                            OK
                          </Button>
                        </Box>
                      </Box>
                    );
                  }
                  : undefined,
                openPickerButton: HiddenOpenPickerButton,
              }}
            />
          </div>
        </EnhancedDatePickerWrapper>
      </LocalizationProvider>
    );
  };