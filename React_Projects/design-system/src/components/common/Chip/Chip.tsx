import React from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface ChipProps {
  label: string;
  onDelete?: () => void;
  variant?: 'filled' | 'outlined' | 'elevated' | 'tonal';
  color?: 'primary' | 'secondary' | 'success' | 'error';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  className?: string;
  icon?: React.ReactNode;
  selected?: boolean;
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
  selected = false,
  onClick,
}) => {
  const baseStyles = 'inline-flex items-center rounded-full font-medium';
  
  const sizeStyles = {
    small: 'text-label-small px-1.5 py-0.5 h-6',
    medium: 'text-label-medium px-2 py-0.5 h-7',
    large: 'text-label-large px-2.5 py-1 h-8',
  };

  const variantStyles = {
    filled: {
      primary: 'bg-[--md-sys-color-primary] text-[--md-sys-color-on-primary] hover:bg-[--md-sys-color-primary-hover] active:bg-[--md-sys-color-primary-pressed]',
      secondary: 'bg-[--md-sys-color-secondary] text-[--md-sys-color-on-secondary] hover:bg-[--md-sys-color-secondary-hover] active:bg-[--md-sys-color-secondary-pressed]',
      success: 'bg-[--md-sys-color-success] text-[--md-sys-color-on-success] hover:bg-[--md-sys-color-success-hover] active:bg-[--md-sys-color-success-pressed]',
      error: 'bg-[--md-sys-color-error] text-[--md-sys-color-on-error] hover:bg-[--md-sys-color-error-hover] active:bg-[--md-sys-color-error-pressed]',
    },
    outlined: {
      primary: 'border border-[--md-sys-color-primary] bg-transparent text-[--md-sys-color-primary] hover:bg-[--md-sys-color-primary-container-low] active:bg-[--md-sys-color-primary-container]',
      secondary: 'border border-[--md-sys-color-secondary] bg-transparent text-[--md-sys-color-secondary] hover:bg-[--md-sys-color-secondary-container-low] active:bg-[--md-sys-color-secondary-container]',
      success: 'border border-[--md-sys-color-success] bg-transparent text-[--md-sys-color-success] hover:bg-[--md-sys-color-success-container-low] active:bg-[--md-sys-color-success-container]',
      error: 'border border-[--md-sys-color-error] bg-transparent text-[--md-sys-color-error] hover:bg-[--md-sys-color-error-container-low] active:bg-[--md-sys-color-error-container]',
    },
    elevated: {
      primary: 'bg-[--md-sys-color-surface-container] text-[--md-sys-color-primary] shadow-elevation-1 hover:shadow-elevation-2 active:shadow-elevation-1',
      secondary: 'bg-[--md-sys-color-surface-container] text-[--md-sys-color-secondary] shadow-elevation-1 hover:shadow-elevation-2 active:shadow-elevation-1',
      success: 'bg-[--md-sys-color-surface-container] text-[--md-sys-color-success] shadow-elevation-1 hover:shadow-elevation-2 active:shadow-elevation-1',
      error: 'bg-[--md-sys-color-surface-container] text-[--md-sys-color-error] shadow-elevation-1 hover:shadow-elevation-2 active:shadow-elevation-1',
    },
    tonal: {
      primary: 'bg-[--md-sys-color-primary-container] text-[--md-sys-color-on-primary-container] hover:bg-[--md-sys-color-primary-container-low] active:bg-[--md-sys-color-primary-container-pressed]',
      secondary: 'bg-[--md-sys-color-secondary-container] text-[--md-sys-color-on-secondary-container] hover:bg-[--md-sys-color-secondary-container-low] active:bg-[--md-sys-color-secondary-container-pressed]',
      success: 'bg-[--md-sys-color-success-container] text-[--md-sys-color-on-success-container] hover:bg-[--md-sys-color-success-container-low] active:bg-[--md-sys-color-success-container-pressed]',
      error: 'bg-[--md-sys-color-error-container] text-[--md-sys-color-on-error-container] hover:bg-[--md-sys-color-error-container-low] active:bg-[--md-sys-color-error-container-pressed]',
    },
  };

  const disabledStyles = disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer';
  const selectedStyles = '';

  return (
    <div
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant][color]} ${disabledStyles} ${selectedStyles} ${className}`}
      onClick={disabled ? undefined : onClick}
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
          className="ml-1 p-0.5 rounded-full hover:bg-on-surface/10 transition-colors duration-200"
          aria-label={`Remove ${label}`}
        >
          <XMarkIcon className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};