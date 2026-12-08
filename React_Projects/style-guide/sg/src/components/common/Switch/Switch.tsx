import React, { forwardRef } from 'react';

import { cn } from '../../../utils/cn';

export interface SwitchProps {
  id?: string;
  checked?: boolean;
  disabled?: boolean;
  variant?: 'default' | 'material' | 'brand';
  size?: 'small' | 'medium' | 'large';
  color?: 'primary' | 'secondary' | 'success' | 'error';
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: boolean;
  className?: string;
  onChange?: (checked: boolean) => void;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
}

const Switch = forwardRef<HTMLInputElement, SwitchProps>(({
  id,
  checked = false,
  disabled = false,
  variant = 'default',
  size = 'medium',
  color = 'primary',
  label,
  description,
  error = false,
  className,
  onChange,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-describedby': ariaDescribedBy,
  ...props
}, ref) => {
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!disabled && onChange) {
      onChange(event.target.checked);
    }
  };

  // Size configurations
  const sizeConfig = {
    small: {
      default: { track: 'w-8 h-5', thumb: 'w-4 h-4', translate: 'translate-x-3' },
      material: { track: 'w-12 h-7', thumb: 'w-6 h-6', translate: 'translate-x-5' },
      brand: { track: 'w-10 h-6', thumb: 'w-5 h-5', translate: 'translate-x-4' }
    },
    medium: {
      default: { track: 'w-11 h-6', thumb: 'w-5 h-5', translate: 'translate-x-5' },
      material: { track: 'w-16 h-9', thumb: 'w-8 h-8', translate: 'translate-x-7' },
      brand: { track: 'w-12 h-7', thumb: 'w-6 h-6', translate: 'translate-x-5' }
    },
    large: {
      default: { track: 'w-14 h-8', thumb: 'w-7 h-7', translate: 'translate-x-6' },
      material: { track: 'w-20 h-11', thumb: 'w-10 h-10', translate: 'translate-x-9' },
      brand: { track: 'w-16 h-9', thumb: 'w-8 h-8', translate: 'translate-x-7' }
    }
  };

  const currentSize = sizeConfig[size][variant];

  // Color configurations
  const colorConfig = {
    primary: {
      track: 'bg-[--md-sys-color-primary]',
      thumb: 'bg-[--md-sys-color-on-primary]',
      focus: 'focus:ring-[--md-sys-color-primary]'
    },
    secondary: {
      track: 'bg-[--md-sys-color-secondary]',
      thumb: 'bg-[--md-sys-color-on-secondary]',
      focus: 'focus:ring-[--md-sys-color-secondary]'
    },
    success: {
      track: 'bg-[--md-sys-color-success]',
      thumb: 'bg-[--md-sys-color-on-success]',
      focus: 'focus:ring-[--md-sys-color-success]'
    },
    error: {
      track: 'bg-[--md-sys-color-error]',
      thumb: 'bg-[--md-sys-color-on-error]',
      focus: 'focus:ring-[--md-sys-color-error]'
    }
  };

  // Variant-specific styling
  const getVariantStyles = () => {
    const baseTrack = `
      relative inline-flex ${currentSize.track} 
      rounded-full transition-colors duration-300 ease-in-out
      cursor-pointer
    `;
    
    const baseThumb = `
      ${currentSize.thumb} bg-[--md-sys-color-surface-container-lowest] rounded-full shadow-lg transform transition-transform duration-300 ease-in-out
      absolute top-1/2 -translate-y-1/2 left-0.5
    `;

    switch (variant) {
      case 'material':
        return {
          track: cn(
            baseTrack,
            'relative overflow-hidden',
            checked 
              ? colorConfig[color].track
              : 'bg-[--md-sys-color-surface-container-highest]',
            disabled && 'opacity-50 cursor-not-allowed'
          ),
          thumb: cn(
            baseThumb,
            'flex items-center justify-center text-[--md-sys-color-on-primary]',
            checked 
              ? `${currentSize.translate} ${colorConfig[color].thumb}`
              : 'translate-x-0.5 bg-[--md-sys-color-outline]',
            disabled && 'bg-[--md-sys-color-surface-container-high]'
          ),
          icon: checked
            ? (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              )
            : (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              )
        };

      case 'brand':
        return {
          track: cn(
            baseTrack,
            'bg-gradient-to-r',
            checked 
              ? 'from-[--color-brand-primary] to-[--color-brand-secondary]'
              : 'from-[--md-sys-color-surface-container] to-[--md-sys-color-surface-container-high]',
            disabled && 'opacity-50 cursor-not-allowed'
          ),
          thumb: cn(
            baseThumb,
            'shadow-lg border-2 border-[--md-sys-color-surface-container-lowest]',
            checked ? currentSize.translate : 'translate-x-0.5',
            disabled && 'bg-[--md-sys-color-surface-container]'
          )
        };

      default:
        return {
          track: cn(
            baseTrack,
            checked 
              ? colorConfig[color].track
              : 'bg-[--md-sys-color-surface-container-highest]',
            disabled && 'opacity-50 cursor-not-allowed'
          ),
          thumb: cn(
            baseThumb,
            checked ? currentSize.translate : 'translate-x-0.5',
            checked ? colorConfig[color].thumb : 'bg-[--md-sys-color-outline]',
            disabled && 'bg-[--md-sys-color-surface-container-high]'
          )
        };
    }
  };

  const styles = getVariantStyles();

  const switchComponent = (
    <label className={cn(
      'relative inline-flex items-center cursor-pointer switch-label',
      disabled && 'cursor-not-allowed',
      className
    )}>
      <input
        ref={ref}
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={handleChange}
        className="sr-only switch-input"
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        {...props}
      />
      <div className={cn(styles.track, 'switch-track')}>
        <div className={styles.thumb}>
          {variant === 'material' && styles.icon}
        </div>
      </div>
    </label>
  );

  if (label || description) {
    return (
      <div className="flex flex-col space-y-2">
        <div className="flex items-center space-x-3">
          {switchComponent}
          <div className="flex-1">
            {label && (
              <label 
                htmlFor={id}
                className={cn(
                  'text-sm font-medium cursor-pointer mb-1',
                  disabled 
                    ? 'text-[--md-sys-color-on-surface-variant] opacity-50' 
                    : error
                      ? 'text-[--md-sys-color-error]'
                      : 'text-[--md-sys-color-on-surface]'
                )}
              >
                {label}
              </label>
            )}
            {description && (
              <p className={cn(
                'text-xs mt-1',
                disabled 
                  ? 'text-[--md-sys-color-on-surface-variant] opacity-50'
                  : error
                    ? 'text-[--md-sys-color-error]'
                    : 'text-[--md-sys-color-on-surface-variant]'
              )}>
                {description}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return switchComponent;
});

Switch.displayName = 'Switch';

export { Switch };
export default Switch;