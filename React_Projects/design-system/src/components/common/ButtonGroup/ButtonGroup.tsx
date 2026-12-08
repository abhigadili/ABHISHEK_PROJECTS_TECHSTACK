import React, { useState, useRef, useEffect } from 'react';
import { ButtonGroup as MuiButtonGroup, ToggleButtonGroup, ToggleButton, Button as MuiButton, Menu, MenuItem, Divider } from '@mui/material';
import { ChevronDown, MoreHorizontal } from 'lucide-react';
import { cn } from '../../../utils/cn';

export interface ButtonGroupOption {
  label: React.ReactNode;
  value: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  tooltip?: string;
}

export interface ButtonGroupProps {
  options: ButtonGroupOption[];
  value?: string;
  onChange: (value: string) => void;
  variant?: 'filled' | 'tonal' | 'outlined' | 'text';
  color?: 'primary' | 'secondary' | 'success' | 'error' | 'warning' | 'info';
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
}

export interface SplitButtonProps {
  primaryAction: {
    label: React.ReactNode;
    onClick: () => void;
    disabled?: boolean;
  };
  options: ButtonGroupOption[];
  value?: string;
  onChange?: (value: string) => void;
  variant?: 'filled' | 'tonal' | 'outlined' | 'text';
  color?: 'primary' | 'secondary' | 'success' | 'error' | 'warning' | 'info';
  disabled?: boolean;
  className?: string;
  'aria-label'?: string;
}

// Enhanced ButtonGroup with M3 design standards
export const ButtonGroup: React.FC<ButtonGroupProps> = ({
  options,
  value,
  onChange,
  variant = 'outlined',
  color = 'primary',
  disabled = false,
  className,
  'aria-label': ariaLabel,
  ...props
}) => {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string>(value || '');

  const currentValue = isControlled ? value : internalValue;

  const handleChange = (
    event: React.MouseEvent<HTMLElement>,
    newValue: string
  ) => {
    if (disabled) return;

    const singleValue = newValue || '';
    if (!isControlled) {
      setInternalValue(singleValue);
    }
    onChange(singleValue);
  };

  // Variant styles for M3 design using same color system as Button component
  const getVariantStyles = (isSelected: boolean) => {
    const baseClasses = cn(
      'h-10 px-4 text-label-large',
      'flex items-center justify-center gap-2',
      'font-medium focus:outline-none focus:ring-0',
      'disabled:opacity-50 disabled:cursor-not-allowed'
    );

    // Color-specific styles - color only controls the theme, variant controls the styling
    const getColorStyles = (isSelected: boolean, variant: string) => {
      switch (color) {
        case 'primary':
          switch (variant) {
            case 'filled':
              return isSelected
                ? '!bg-[--md-sys-color-primary] !text-[--md-sys-color-on-primary] !border !border-[--md-sys-color-primary]'
                : '!bg-transparent !text-[--md-sys-color-primary] !border !border-[--md-sys-color-primary] hover:!bg-[--md-sys-color-primary-container] hover:!text-[--md-sys-color-on-primary-container]';
            case 'tonal':
              return isSelected
                ? '!bg-[--md-sys-color-primary-container] !text-[--md-sys-color-on-primary-container] !shadow-sm'
                : '!text-[--md-sys-color-on-surface] hover:!bg-[--md-sys-color-primary-container] hover:!text-[--md-sys-color-on-primary-container] active:!bg-[--md-sys-color-primary-container]';
            case 'outlined':
              return isSelected
                ? '!bg-[--md-sys-color-primary-container] !text-black'
                : '!bg-transparent !text-black hover:!bg-[--md-sys-color-primary-container-low] hover:!text-black active:!bg-[--md-sys-color-primary-container] active:!text-black';
            case 'text':
              return isSelected
                ? '!bg-[--md-sys-color-primary-container] !text-[--md-sys-color-on-primary-container]'
                : '!bg-transparent !text-[--md-sys-color-primary] hover:!bg-[--md-sys-color-primary-container] hover:!text-[--md-sys-color-on-primary-container] active:!bg-[--md-sys-color-primary-container]';
            default:
              return '';
          }
        case 'secondary':
          switch (variant) {
            case 'filled':
              return isSelected
                ? '!bg-[--md-sys-color-secondary] !text-[--md-sys-color-on-secondary] !shadow-sm'
                : '!bg-transparent !text-[--md-sys-color-secondary] !border !border-[--md-sys-color-secondary] hover:!bg-[--md-sys-color-secondary-container] hover:!text-[--md-sys-color-on-secondary-container]';
            case 'tonal':
              return isSelected
                ? '!bg-[--md-sys-color-secondary-container] !text-[--md-sys-color-on-secondary-container] !shadow-sm'
                : '!text-[--md-sys-color-on-surface] hover:!bg-[--md-sys-color-secondary-container] hover:!text-[--md-sys-color-on-secondary-container] active:!bg-[--md-sys-color-secondary-container]';
            case 'outlined':
              return isSelected
                ? '!bg-[--md-sys-color-secondary-container] !text-black'
                : '!bg-transparent !text-black hover:!bg-[--md-sys-color-secondary-container-low] hover:!text-black active:!bg-[--md-sys-color-secondary-container] active:!text-black';
            case 'text':
              return isSelected
                ? '!bg-[--md-sys-color-secondary-container] !text-[--md-sys-color-on-secondary-container]'
                : '!bg-transparent !text-[--md-sys-color-secondary] hover:!bg-[--md-sys-color-secondary-container] hover:!text-[--md-sys-color-on-secondary-container] active:!bg-[--md-sys-color-secondary-container]';
            default:
              return '';
          }
        case 'success':
          switch (variant) {
            case 'filled':
              return isSelected
                ? '!bg-[--md-sys-color-success] !text-[--md-sys-color-on-success] !shadow-sm'
                : '!bg-transparent !text-[--md-sys-color-success] !border !border-[--md-sys-color-success] hover:!bg-[--md-sys-color-success-container] hover:!text-[--md-sys-color-on-success-container]';
            case 'tonal':
              return isSelected
                ? '!bg-[--md-sys-color-success-container] !text-[--md-sys-color-on-success-container] !shadow-sm'
                : '!text-[--md-sys-color-on-surface] hover:!bg-[--md-sys-color-success-container] hover:!text-[--md-sys-color-on-success-container] active:!bg-[--md-sys-color-success-container]';
            case 'outlined':
              return isSelected
                ? '!bg-[--md-sys-color-success-container] !text-black'
                : '!bg-transparent !text-black hover:!bg-[--md-sys-color-success-container-low] hover:!text-black active:!bg-[--md-sys-color-success-container] active:!text-black';
            case 'text':
              return isSelected
                ? '!bg-[--md-sys-color-success-container] !text-[--md-sys-color-on-success-container]'
                : '!bg-transparent !text-[--md-sys-color-success] hover:!bg-[--md-sys-color-success-container] hover:!text-[--md-sys-color-on-success-container] active:!bg-[--md-sys-color-success-container]';
            default:
              return '';
          }
        case 'error':
          switch (variant) {
            case 'filled':
              return isSelected
                ? '!bg-[--md-sys-color-error] !text-[--md-sys-color-on-error] hover:!bg-[--md-sys-color-error-hover] active:!bg-[--md-sys-color-error-pressed] !shadow-sm'
                : '!text-[--md-sys-color-on-surface] hover:!bg-[--md-sys-color-surface-container-low] active:!bg-[--md-sys-color-surface-container]';
            case 'tonal':
              return isSelected
                ? '!bg-[--md-sys-color-error-container] !text-[--md-sys-color-on-error-container] hover:!bg-[--md-sys-color-error-hover] active:!bg-[--md-sys-color-error-pressed] !shadow-sm'
                : '!text-[--md-sys-color-on-surface] hover:!bg-[--md-sys-color-surface-container-low] active:!bg-[--md-sys-color-surface-container]';
            case 'outlined':
              return isSelected
                ? '!bg-[--md-sys-color-error-container] !text-[--md-sys-color-on-error-container] hover:!bg-[--md-sys-color-error-container-hover] active:!bg-[--md-sys-color-error-container-pressed]'
                : '!bg-transparent !text-[--md-sys-color-error] hover:!bg-[--md-sys-color-error-container-low] active:!bg-[--md-sys-color-error-container]';
            case 'text':
              return isSelected
                ? '!bg-[--md-sys-color-error-container] !text-[--md-sys-color-on-error-container] hover:!bg-[--md-sys-color-error-container-hover] active:!bg-[--md-sys-color-error-container-pressed]'
                : '!bg-transparent !text-[--md-sys-color-error] hover:!bg-[--md-sys-color-error-container-low] active:!bg-[--md-sys-color-error-container]';
            default:
              return '';
          }
        case 'warning':
          switch (variant) {
            case 'filled':
              return isSelected
                ? '!bg-[--md-sys-color-warning] !text-[--md-sys-color-on-warning] hover:!bg-[--md-sys-color-warning-hover] active:!bg-[--md-sys-color-warning-pressed] !shadow-sm'
                : '!text-[--md-sys-color-on-surface] hover:!bg-[--md-sys-color-surface-container-low] active:!bg-[--md-sys-color-surface-container]';
            case 'tonal':
              return isSelected
                ? '!bg-[--md-sys-color-warning-container] !text-[--md-sys-color-on-warning-container] hover:!bg-[--md-sys-color-warning-hover] active:!bg-[--md-sys-color-warning-pressed] !shadow-sm'
                : '!text-[--md-sys-color-on-surface] hover:!bg-[--md-sys-color-surface-container-low] active:!bg-[--md-sys-color-surface-container]';
            case 'outlined':
              return isSelected
                ? '!bg-[--md-sys-color-warning-container] !text-[--md-sys-color-on-warning-container] hover:!bg-[--md-sys-color-warning-container-hover] active:!bg-[--md-sys-color-warning-container-pressed]'
                : '!bg-transparent !text-[--md-sys-color-warning] hover:!bg-[--md-sys-color-warning-container-low] active:!bg-[--md-sys-color-warning-container]';
            case 'text':
              return isSelected
                ? '!bg-[--md-sys-color-warning-container] !text-[--md-sys-color-on-warning-container] hover:!bg-[--md-sys-color-warning-container-hover] active:!bg-[--md-sys-color-warning-container-pressed]'
                : '!bg-transparent !text-[--md-sys-color-warning] hover:!bg-[--md-sys-color-warning-container-low] active:!bg-[--md-sys-color-warning-container]';
            default:
              return '';
          }
        case 'info':
          switch (variant) {
            case 'filled':
              return isSelected
                ? '!bg-[--md-sys-color-info] !text-[--md-sys-color-on-info] hover:!bg-[--md-sys-color-info-hover] active:!bg-[--md-sys-color-info-pressed] !shadow-sm'
                : '!text-[--md-sys-color-on-surface] hover:!bg-[--md-sys-color-surface-container-low] active:!bg-[--md-sys-color-surface-container]';
            case 'tonal':
              return isSelected
                ? '!bg-[--md-sys-color-info-container] !text-[--md-sys-color-on-info-container] hover:!bg-[--md-sys-color-info-hover] active:!bg-[--md-sys-color-info-pressed] !shadow-sm'
                : '!text-[--md-sys-color-on-surface] hover:!bg-[--md-sys-color-surface-container-low] active:!bg-[--md-sys-color-surface-container]';
            case 'outlined':
              return isSelected
                ? '!bg-[--md-sys-color-info-container] !text-[--md-sys-color-on-info-container] hover:!bg-[--md-sys-color-info-container-hover] active:!bg-[--md-sys-color-info-container-pressed]'
                : '!bg-transparent !text-[--md-sys-color-info] hover:!bg-[--md-sys-color-info-container-low] active:!bg-[--md-sys-color-info-container]';
            case 'text':
              return isSelected
                ? '!bg-[--md-sys-color-info-container] !text-[--md-sys-color-on-info-container] hover:!bg-[--md-sys-color-info-container-hover] active:!bg-[--md-sys-color-info-container-pressed]'
                : '!bg-transparent !text-[--md-sys-color-info] hover:!bg-[--md-sys-color-info-container-low] active:!bg-[--md-sys-color-info-container]';
            default:
              return '';
          }
        default:
          return '';
      }
    };

    return cn(baseClasses, getColorStyles(isSelected, variant));
  };

  // Border styles for outlined variant
  const getBorderColor = () => {
    switch (color) {
      case 'primary':
        return '!border-[--md-sys-color-primary]';
      case 'secondary':
        return '!border-[--md-sys-color-secondary]';
      case 'success':
        return '!border-[--md-sys-color-success]';
      case 'error':
        return '!border-[--md-sys-color-error]';
      case 'warning':
        return '!border-[--md-sys-color-warning]';
      case 'info':
        return '!border-[--md-sys-color-info]';
      default:
        return '!border-[--md-sys-color-outline]';
    }
  };

  const getBorderStyles = () => {
    if (variant === 'outlined' || variant === 'filled') {
      return cn(
        '!border !border-solid',
        getBorderColor()
      );
    }
    return '';
  };

  return (
    <ToggleButtonGroup
      value={currentValue}
      exclusive
      onChange={handleChange}
      disabled={disabled}
      aria-label={ariaLabel}
      className={cn('inline-flex rounded-lg overflow-hidden', className)}
    >
      {options.map((option, index) => {
        const isSelected = currentValue === option.value;
        const isFirst = index === 0;
        const isLast = index === options.length - 1;

        return (
          <ToggleButton
            key={option.value}
            value={option.value}
            disabled={option.disabled || disabled}
            disableRipple
            aria-label={option.tooltip || String(option.label)}
            className={cn(
              getVariantStyles(isSelected),
              getBorderStyles(),
              '!rounded-none',
              isFirst && '!rounded-l-lg',
              isLast && '!rounded-r-lg',
              !isLast && (variant === 'outlined' || variant === 'filled') && '!border-r-0'
            )}
          >
            <div className="flex items-center gap-2">
              {option.icon && (
                <span className="flex items-center w-5 h-5">
                  {option.icon}
                </span>
              )}
              <span>{option.label}</span>
            </div>
          </ToggleButton>
        );
      })}
    </ToggleButtonGroup>
  );
};

export const SplitButton: React.FC<SplitButtonProps> = ({
  primaryAction,
  options,
  value,
  onChange,
  variant = 'outlined',
  color = 'primary',
  disabled = false,
  className,
  'aria-label': ariaLabel,
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);
  const normalizedValue = value || options[0]?.value || '';
  const selectedOption = options.find(opt => opt.value === normalizedValue) || options[0];

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleMenuItemClick = (option: ButtonGroupOption) => {
    if (onChange) {
      onChange(option.value);
    }
    handleClose();
  };

  const handlePrimaryAction = () => {
    if (primaryAction.onClick) {
      primaryAction.onClick();
    }
  };

  const getVariantStyles = (isSelected: boolean) => {
    const baseClasses = cn(
      'h-10 px-4 text-label-large',
      'flex items-center justify-center gap-2',
      'font-medium transition-all duration-200',
      'border-0 focus:outline-none focus:ring-0',
      'disabled:opacity-50 disabled:cursor-not-allowed'
    );

    // Color-specific styles - color only controls the theme, variant controls the styling
    const getColorStyles = (isSelected: boolean, variant: string) => {
      switch (color) {
        case 'primary':
          switch (variant) {
            case 'filled':
              return isSelected
                ? '!bg-[--md-sys-color-primary] !text-[--md-sys-color-on-primary] hover:!bg-[--md-sys-color-primary-hover] active:!bg-[--md-sys-color-primary-pressed] !shadow-sm'
                : '!text-[--md-sys-color-on-surface] hover:!bg-[--md-sys-color-surface-container-low] active:!bg-[--md-sys-color-surface-container]';
            case 'tonal':
              return isSelected
                ? '!bg-[--md-sys-color-primary-container] !text-[--md-sys-color-on-primary-container] hover:!bg-[--md-sys-color-primary-hover] active:!bg-[--md-sys-color-primary-pressed] !shadow-sm'
                : '!text-[--md-sys-color-on-surface] hover:!bg-[--md-sys-color-surface-container-low] active:!bg-[--md-sys-color-surface-container]';
            case 'outlined':
              return isSelected
                ? '!bg-[--md-sys-color-primary-container] !text-black hover:!bg-[--md-sys-color-primary-container-hover] active:!bg-[--md-sys-color-primary-container-pressed]'
                : '!bg-transparent !text-black hover:!bg-[--md-sys-color-primary-container-low] active:!bg-[--md-sys-color-primary-container]';
            case 'text':
              return isSelected
                ? '!bg-[--md-sys-color-primary-container] !text-[--md-sys-color-on-primary-container] hover:!bg-[--md-sys-color-primary-container-hover] active:!bg-[--md-sys-color-primary-container-pressed]'
                : '!bg-transparent !text-[--md-sys-color-primary] hover:!bg-[--md-sys-color-primary-container-low] active:!bg-[--md-sys-color-primary-container]';
            default:
              return '';
          }
        case 'secondary':
          switch (variant) {
            case 'filled':
              return isSelected
                ? '!bg-[--md-sys-color-secondary] !text-[--md-sys-color-on-secondary] hover:!bg-[--md-sys-color-secondary-hover] active:!bg-[--md-sys-color-secondary-pressed] !shadow-sm'
                : '!bg-transparent !text-[--md-sys-color-secondary] !border !border-[--md-sys-color-secondary] hover:!bg-[--md-sys-color-secondary-container] hover:!text-[--md-sys-color-on-secondary-container]';
            case 'tonal':
              return isSelected
                ? '!bg-[--md-sys-color-secondary-container] !text-[--md-sys-color-on-secondary-container] hover:!bg-[--md-sys-color-secondary-hover] active:!bg-[--md-sys-color-secondary-pressed] !shadow-sm'
                : '!text-[--md-sys-color-on-surface] hover:!bg-[--md-sys-color-secondary-container] hover:!text-[--md-sys-color-on-secondary-container] active:!bg-[--md-sys-color-secondary-container]';
            case 'outlined':
              return isSelected
                ? '!bg-[--md-sys-color-secondary-container] !text-black hover:!bg-[--md-sys-color-secondary-container-hover] active:!bg-[--md-sys-color-secondary-container-pressed]'
                : '!bg-transparent !text-black hover:!bg-[--md-sys-color-secondary-container-low] hover:!text-black active:!bg-[--md-sys-color-secondary-container] active:!text-black';
            case 'text':
              return isSelected
                ? '!bg-[--md-sys-color-secondary-container] !text-[--md-sys-color-on-secondary-container] hover:!bg-[--md-sys-color-secondary-container-hover] active:!bg-[--md-sys-color-secondary-container-pressed]'
                : '!bg-transparent !text-[--md-sys-color-secondary] hover:!bg-[--md-sys-color-secondary-container] hover:!text-[--md-sys-color-on-secondary-container] active:!bg-[--md-sys-color-secondary-container]';
            default:
              return '';
          }
        case 'success':
          switch (variant) {
            case 'filled':
              return isSelected
                ? '!bg-[--md-sys-color-success] !text-[--md-sys-color-on-success] hover:!bg-[--md-sys-color-success-hover] active:!bg-[--md-sys-color-success-pressed] !shadow-sm'
                : '!bg-transparent !text-[--md-sys-color-success] !border !border-[--md-sys-color-success] hover:!bg-[--md-sys-color-success-container] hover:!text-[--md-sys-color-on-success-container]';
            case 'tonal':
              return isSelected
                ? '!bg-[--md-sys-color-success-container] !text-[--md-sys-color-on-success-container] hover:!bg-[--md-sys-color-success-hover] active:!bg-[--md-sys-color-success-pressed] !shadow-sm'
                : '!text-[--md-sys-color-on-surface] hover:!bg-[--md-sys-color-success-container] hover:!text-[--md-sys-color-on-success-container] active:!bg-[--md-sys-color-success-container]';
            case 'outlined':
              return isSelected
                ? '!bg-[--md-sys-color-success-container] !text-black hover:!bg-[--md-sys-color-success-container-hover] active:!bg-[--md-sys-color-success-container-pressed]'
                : '!bg-transparent !text-black hover:!bg-[--md-sys-color-success-container-low] hover:!text-black active:!bg-[--md-sys-color-success-container] active:!text-black';
            case 'text':
              return isSelected
                ? '!bg-[--md-sys-color-success-container] !text-[--md-sys-color-on-success-container] hover:!bg-[--md-sys-color-success-container-hover] active:!bg-[--md-sys-color-success-container-pressed]'
                : '!bg-transparent !text-[--md-sys-color-success] hover:!bg-[--md-sys-color-success-container] hover:!text-[--md-sys-color-on-success-container] active:!bg-[--md-sys-color-success-container]';
            default:
              return '';
          }
        case 'error':
          switch (variant) {
            case 'filled':
              return isSelected
                ? '!bg-[--md-sys-color-error] !text-[--md-sys-color-on-error] hover:!bg-[--md-sys-color-error-hover] active:!bg-[--md-sys-color-error-pressed] !shadow-sm'
                : '!text-[--md-sys-color-on-surface] hover:!bg-[--md-sys-color-surface-container-low] active:!bg-[--md-sys-color-surface-container]';
            case 'tonal':
              return isSelected
                ? '!bg-[--md-sys-color-error-container] !text-[--md-sys-color-on-error-container] hover:!bg-[--md-sys-color-error-hover] active:!bg-[--md-sys-color-error-pressed] !shadow-sm'
                : '!text-[--md-sys-color-on-surface] hover:!bg-[--md-sys-color-surface-container-low] active:!bg-[--md-sys-color-surface-container]';
            case 'outlined':
              return isSelected
                ? '!bg-[--md-sys-color-error-container] !text-[--md-sys-color-on-error-container] hover:!bg-[--md-sys-color-error-container-hover] active:!bg-[--md-sys-color-error-container-pressed]'
                : '!bg-transparent !text-[--md-sys-color-error] hover:!bg-[--md-sys-color-error-container-low] active:!bg-[--md-sys-color-error-container]';
            case 'text':
              return isSelected
                ? '!bg-[--md-sys-color-error-container] !text-[--md-sys-color-on-error-container] hover:!bg-[--md-sys-color-error-container-hover] active:!bg-[--md-sys-color-error-container-pressed]'
                : '!bg-transparent !text-[--md-sys-color-error] hover:!bg-[--md-sys-color-error-container-low] active:!bg-[--md-sys-color-error-container]';
            default:
              return '';
          }
        case 'warning':
          switch (variant) {
            case 'filled':
              return isSelected
                ? '!bg-[--md-sys-color-warning] !text-[--md-sys-color-on-warning] hover:!bg-[--md-sys-color-warning-hover] active:!bg-[--md-sys-color-warning-pressed] !shadow-sm'
                : '!text-[--md-sys-color-on-surface] hover:!bg-[--md-sys-color-surface-container-low] active:!bg-[--md-sys-color-surface-container]';
            case 'tonal':
              return isSelected
                ? '!bg-[--md-sys-color-warning-container] !text-[--md-sys-color-on-warning-container] hover:!bg-[--md-sys-color-warning-hover] active:!bg-[--md-sys-color-warning-pressed] !shadow-sm'
                : '!text-[--md-sys-color-on-surface] hover:!bg-[--md-sys-color-surface-container-low] active:!bg-[--md-sys-color-surface-container]';
            case 'outlined':
              return isSelected
                ? '!bg-[--md-sys-color-warning-container] !text-[--md-sys-color-on-warning-container] hover:!bg-[--md-sys-color-warning-container-hover] active:!bg-[--md-sys-color-warning-container-pressed]'
                : '!bg-transparent !text-[--md-sys-color-warning] hover:!bg-[--md-sys-color-warning-container-low] active:!bg-[--md-sys-color-warning-container]';
            case 'text':
              return isSelected
                ? '!bg-[--md-sys-color-warning-container] !text-[--md-sys-color-on-warning-container] hover:!bg-[--md-sys-color-warning-container-hover] active:!bg-[--md-sys-color-warning-container-pressed]'
                : '!bg-transparent !text-[--md-sys-color-warning] hover:!bg-[--md-sys-color-warning-container-low] active:!bg-[--md-sys-color-warning-container]';
            default:
              return '';
          }
        case 'info':
          switch (variant) {
            case 'filled':
              return isSelected
                ? '!bg-[--md-sys-color-info] !text-[--md-sys-color-on-info] hover:!bg-[--md-sys-color-info-hover] active:!bg-[--md-sys-color-info-pressed] !shadow-sm'
                : '!text-[--md-sys-color-on-surface] hover:!bg-[--md-sys-color-surface-container-low] active:!bg-[--md-sys-color-surface-container]';
            case 'tonal':
              return isSelected
                ? '!bg-[--md-sys-color-info-container] !text-[--md-sys-color-on-info-container] hover:!bg-[--md-sys-color-info-hover] active:!bg-[--md-sys-color-info-pressed] !shadow-sm'
                : '!text-[--md-sys-color-on-surface] hover:!bg-[--md-sys-color-surface-container-low] active:!bg-[--md-sys-color-surface-container]';
            case 'outlined':
              return isSelected
                ? '!bg-[--md-sys-color-info-container] !text-[--md-sys-color-on-info-container] hover:!bg-[--md-sys-color-info-container-hover] active:!bg-[--md-sys-color-info-container-pressed]'
                : '!bg-transparent !text-[--md-sys-color-info] hover:!bg-[--md-sys-color-info-container-low] active:!bg-[--md-sys-color-info-container]';
            case 'text':
              return isSelected
                ? '!bg-[--md-sys-color-info-container] !text-[--md-sys-color-on-info-container] hover:!bg-[--md-sys-color-info-container-hover] active:!bg-[--md-sys-color-info-container-pressed]'
                : '!bg-transparent !text-[--md-sys-color-info] hover:!bg-[--md-sys-color-info-container-low] active:!bg-[--md-sys-color-info-container]';
            default:
              return '';
          }
        default:
          return '';
      }
    };

    return cn(baseClasses, getColorStyles(isSelected, variant));
  };

  return (
    <div className={cn('inline-flex rounded-lg overflow-hidden', className)} aria-label={ariaLabel}>
      <MuiButton
        onClick={handlePrimaryAction}
        disabled={primaryAction.disabled || disabled}
        disableRipple
        className={cn(
          getVariantStyles(true), // Primary action is always "selected"
          'rounded-l-lg !rounded-r-none',
          '!border-r !border-r-white'
        )}
        style={{ borderRightStyle: 'solid' }}
      >
        <div className="flex items-center gap-2">
          {selectedOption.icon && (
            <span className="flex items-center">
              {selectedOption.icon}
            </span>
          )}
          <span>{selectedOption.label}</span>
        </div>
      </MuiButton>
      
      <MuiButton
        onClick={handleClick}
        disabled={disabled}
        disableRipple
        aria-expanded={open ? 'true' : undefined}
        aria-label="Show more options"
        className={cn(
          getVariantStyles(true), // Dropdown button matches primary action
          'rounded-r-lg !min-w-0 px-2 !rounded-l-none',
          '-ml-px'
        )}
      >
        <ChevronDown className="w-4 h-4" />
      </MuiButton>

      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        PaperProps={{
          className: 'mt-1 bg-surface border border-outline-variant rounded-lg shadow-lg min-w-48'
        }}
      >
        {options.map((option, index) => {
          // Only one can be selected
          const isSelected = option.value === normalizedValue;
          return (
            <MenuItem
              key={option.value}
              onClick={() => handleMenuItemClick(option)}
              disabled={option.disabled}
              selected={isSelected}
              className={cn(
                'px-4 py-3 text-on-surface hover:bg-surface-container-high focus:bg-surface-container-high transition-colors',
                isSelected && '!bg-surface-container-high',
                index === 0 && 'pt-4', // Extra top padding for first item
                index !== options.length - 1 && '!mb-[1px]'
              )}
              sx={{
                borderRadius: '0 !important',
                '&:hover': {
                  borderRadius: '0 !important'
                },
                '&:focus': {
                  borderRadius: '0 !important'
                }
              }}
              style={{ marginBottom: index !== options.length - 1 ? 1 : 0 }}
            >
              <div className="flex items-center gap-3">
                {option.icon && <span className="w-5 h-5 flex items-center">{option.icon}</span>}
                <span>{option.label}</span>
                {isSelected && (
                  <span className="ml-auto text-primary">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </span>
                )}
              </div>
            </MenuItem>
          );
        })}
      </Menu>
    </div>
  );
};

export default ButtonGroup;