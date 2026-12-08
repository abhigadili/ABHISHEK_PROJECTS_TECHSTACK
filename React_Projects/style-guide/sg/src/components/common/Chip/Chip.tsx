import { XMarkIcon } from '@heroicons/react/24/outline';
import React from 'react';

interface ChipProps {
  label: string;
  onDelete?: () => void;
  variant?: 'filled' | 'outlined' | 'elevated' | 'tonal';
  color?: 'primary' | 'secondary' | 'success' | 'error' | 'warning' | 'info';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  className?: string;
  icon?: React.ReactNode;
  onClick?: () => void;
}

export const Chip: React.FC<ChipProps> = ({
  label,
  onDelete,
  variant = 'filled',
  color = 'primary',
  size = 'medium',
  disabled = false,
  className = '',
  icon,
  onClick,
}) => {
  const baseStyles = 'inline-flex items-center rounded-full font-medium';

  const sizeStyles = {
    small: 'text-label-small px-2.5 py-0.8 h-6',
    medium: 'text-label-medium px-2 py-0.5 h-7',
    large: 'text-label-large px-2.5 py-1 h-8',
  };

  const variantStyles = {
    filled: {
      primary: onClick ? 'bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary] hover:bg-[--md-sys-color-primary-hover] active:bg-[--md-sys-color-primary-pressed]' : 'bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary]',
      secondary: onClick ? 'bg-[--md-sys-color-secondary] text-[--md-sys-color-on-secondary] hover:bg-[--md-sys-color-secondary-hover] active:bg-[--md-sys-color-secondary-pressed]' : 'bg-[--md-sys-color-secondary] text-[--md-sys-color-on-secondary]',
      success: onClick ? 'bg-[--md-sys-color-success] text-[--md-sys-color-on-success] hover:bg-[--md-sys-color-success-hover] active:bg-[--md-sys-color-success-pressed]' : 'bg-[--md-sys-color-success] text-[--md-sys-color-on-success]',
      error: onClick ? 'bg-[--md-sys-color-error] text-[--md-sys-color-on-error] hover:bg-[--md-sys-color-error-hover] active:bg-[--md-sys-color-error-pressed]' : 'bg-[--md-sys-color-error] text-[--md-sys-color-on-error]',
      warning: onClick ? 'bg-[--md-sys-color-warning] text-[--md-sys-color-on-warning] hover:opacity-90 active:opacity-80' : 'bg-[--md-sys-color-warning] text-[--md-sys-color-on-warning]',
      info: onClick ? 'bg-[--md-sys-color-info] text-[--md-sys-color-on-info] hover:bg-[--md-sys-color-info-hover] active:bg-[--md-sys-color-info-pressed]' : 'bg-[--md-sys-color-info] text-[--md-sys-color-on-info]',
    },
    outlined: {
      primary: onClick ? 'border border-[--md-sys-color-primary] bg-transparent text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] active:bg-[--md-sys-color-primary-container]' : 'border border-[--md-sys-color-primary] bg-transparent text-[--md-sys-color-primary]',
      secondary: onClick ? 'border border-[--md-sys-color-secondary] bg-transparent text-[--md-sys-color-secondary] hover:bg-[--md-sys-color-secondary-container-low] active:bg-[--md-sys-color-secondary-container]' : 'border border-[--md-sys-color-secondary] bg-transparent text-[--md-sys-color-secondary]',
      success: onClick ? 'border border-[--md-sys-color-success] bg-transparent text-[--md-sys-color-success] hover:bg-[--md-sys-color-success-container-low] active:bg-[--md-sys-color-success-container]' : 'border border-[--md-sys-color-success] bg-transparent text-[--md-sys-color-success]',
      error: onClick ? 'border border-[--md-sys-color-error] bg-transparent text-[--md-sys-color-error] hover:bg-[--md-sys-color-error-container-low] active:bg-[--md-sys-color-error-container]' : 'border border-[--md-sys-color-error] bg-transparent text-[--md-sys-color-error]',
      warning: onClick ? 'border border-[--md-sys-color-warning] bg-transparent text-[--md-sys-color-warning] hover:bg-[--md-sys-color-warning-container]/20 active:bg-[--md-sys-color-warning-container]/40' : 'border border-[--md-sys-color-warning] bg-transparent text-[--md-sys-color-warning]',
      info: onClick ? 'border border-[--md-sys-color-info] bg-transparent text-[--md-sys-color-info] hover:bg-[--md-sys-color-info-container-low] active:bg-[--md-sys-color-info-container]' : 'border border-[--md-sys-color-info] bg-transparent text-[--md-sys-color-info]',
    },
    elevated: {
      primary: onClick ? 'bg-[--md-sys-color-surface-container] text-[--md-sys-color-primary] shadow-elevation-1 hover:shadow-elevation-2 active:shadow-elevation-1' : 'bg-[--md-sys-color-surface-container] text-[--md-sys-color-primary] shadow-elevation-1',
      secondary: onClick ? 'bg-[--md-sys-color-surface-container] text-[--md-sys-color-secondary] shadow-elevation-1 hover:shadow-elevation-2 active:shadow-elevation-1' : 'bg-[--md-sys-color-surface-container] text-[--md-sys-color-secondary] shadow-elevation-1',
      success: onClick ? 'bg-[--md-sys-color-surface-container] text-[--md-sys-color-success] shadow-elevation-1 hover:shadow-elevation-2 active:shadow-elevation-1' : 'bg-[--md-sys-color-surface-container] text-[--md-sys-color-success] shadow-elevation-1',
      error: onClick ? 'bg-[--md-sys-color-surface-container] text-[--md-sys-color-error] shadow-elevation-1 hover:shadow-elevation-2 active:shadow-elevation-1' : 'bg-[--md-sys-color-surface-container] text-[--md-sys-color-error] shadow-elevation-1',
      warning: onClick ? 'bg-[--md-sys-color-surface-container] text-[--md-sys-color-warning] shadow-elevation-1 hover:shadow-elevation-2 active:shadow-elevation-1' : 'bg-[--md-sys-color-surface-container] text-[--md-sys-color-warning] shadow-elevation-1',
      info: onClick ? 'bg-[--md-sys-color-surface-container] text-[--md-sys-color-info] shadow-elevation-1 hover:shadow-elevation-2 active:shadow-elevation-1' : 'bg-[--md-sys-color-surface-container] text-[--md-sys-color-info] shadow-elevation-1',
    },
    tonal: {
      primary: onClick ? 'bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] hover:bg-[--md-sys-color-primary-container-low] active:bg-[--md-sys-color-primary-container-pressed]' : 'bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container]',
      secondary: onClick ? 'bg-[--md-sys-color-secondary-container] text-[--md-sys-color-on-secondary-container] hover:bg-[--md-sys-color-secondary-container-low] active:bg-[--md-sys-color-secondary-container-pressed]' : 'bg-[--md-sys-color-secondary-container] text-[--md-sys-color-on-secondary-container]',
      success: onClick ? 'bg-[--md-sys-color-success-container] text-[--md-sys-color-on-success-container] hover:bg-[--md-sys-color-success-container-low] active:bg-[--md-sys-color-success-container-pressed]' : 'bg-[--md-sys-color-success-container] text-[--md-sys-color-on-success-container]',
      error: onClick ? 'bg-[--md-sys-color-error-container] text-[--md-sys-color-on-error-container] hover:bg-[--md-sys-color-error-container-low] active:bg-[--md-sys-color-error-container-pressed]' : 'bg-[--md-sys-color-error-container] text-[--md-sys-color-on-error-container]',
      warning: onClick ? 'bg-[--md-sys-color-warning-container] text-[--md-sys-color-on-warning-container] hover:opacity-90 active:opacity-80' : 'bg-[--md-sys-color-warning-container] text-[--md-sys-color-on-warning-container]',
      info: onClick ? 'bg-[--md-sys-color-info-container] text-[--md-sys-color-on-info-container] hover:bg-[--md-sys-color-info-container-low] active:bg-[--md-sys-color-info-container-pressed]' : 'bg-[--md-sys-color-info-container] text-[--md-sys-color-on-info-container]',
    },
  };

  const disabledStyles = disabled ? 'opacity-50 cursor-not-allowed' : (onClick ? 'cursor-pointer' : 'cursor-default');
  const selectedStyles = '';

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled || !onClick) return;

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick();
    }
  };

  return (
    <div
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant][color]} ${disabledStyles} ${selectedStyles} ${className}`}
      onClick={disabled ? undefined : onClick}
      onKeyDown={handleKeyDown}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {icon && <span className="mr-1">{icon}</span>}
      <span className="font-label">{label}</span>
      {onDelete && !disabled && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="ml-1 p-0.5 rounded-full hover:bg-rds-on-surface/10 transition-colors duration-200"
          aria-label={`Remove ${label}`}
        >
          <XMarkIcon className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};