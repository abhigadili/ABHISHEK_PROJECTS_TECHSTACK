import React from 'react';
import { Button as MuiButton, type ButtonProps as MuiButtonProps, CircularProgress, IconButton as MuiIconButton, type IconButtonProps as MuiIconButtonProps } from '@mui/material';
import { cn } from '../../../utils/cn';

export interface ButtonProps extends Omit<MuiButtonProps, 'variant' | 'size'> {
  variant?: 'filled' | 'tonal' | 'outlined' | 'text' | 'elevated';
  size?: 'medium' | 'icon';
  rounded?: 'default' | 'full';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  loading?: boolean;
  iconVariant?: 'standard' | 'filled' | 'tonal' | 'outlined';
  iconShape?: 'circle' | 'square';
}

const getMuiVariant = (variant: string) => {
  if (variant === 'outlined') return 'outlined';
  if (variant === 'text') return 'text';
  // filled, tonal, elevated all use contained as base
  return 'contained';
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({
    className,
    variant = 'filled',
    size = 'medium',
    rounded = 'default',
    leftIcon,
    rightIcon,
    children,
    loading = false,
    disabled: disabledProp,
    color,
    iconVariant = 'standard',
    iconShape = 'circle',
    ...props
  }, ref) => {
    const isDisabled = Boolean(disabledProp);
    const isIconButton = size === 'icon';

    // For tonal, force color to 'secondary' for MUI contained
    const muiColor = variant === 'tonal' ? 'secondary' : color || 'primary';

    // M3 icon button styles
    const iconButtonClasses = {
      standard: color === 'error'
        ? 'text-[--md-sys-color-error] disabled:!bg-transparent disabled:!text-[--md-sys-color-on-surface-variant]'
        : color === 'success'
        ? 'text-[--md-sys-color-success] disabled:!bg-transparent disabled:!text-[--md-sys-color-on-surface-variant]'
        : color === 'secondary'
        ? 'text-[--md-sys-color-secondary] disabled:!bg-transparent disabled:!text-[--md-sys-color-on-surface-variant]'
        : 'text-on-surface disabled:!bg-transparent disabled:!text-[--md-sys-color-on-surface-variant]',
      filled: color === 'error'
        ? 'bg-[--md-sys-color-error] text-[--md-sys-color-on-error] hover:!bg-[--md-sys-color-error-hover] active:!bg-[--md-sys-color-error-pressed] disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]'
        : color === 'success'
        ? 'bg-[--md-sys-color-success] text-[--md-sys-color-on-success] hover:!bg-[--md-sys-color-success-hover] active:!bg-[--md-sys-color-success-pressed] disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]'
        : color === 'secondary'
        ? 'bg-secondary text-on-secondary hover:!bg-secondary-hover active:!bg-secondary-pressed disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]'
        : 'bg-primary text-on-primary hover:!bg-primary-hover active:!bg-primary-pressed disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]',
      tonal: color === 'error'
        ? 'bg-[--md-sys-color-error-container] text-[--md-sys-color-error] hover:!bg-[--md-sys-color-error-container-low] active:!bg-[--md-sys-color-error] disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]'
        : color === 'success'
        ? 'bg-[--md-sys-color-success-container] text-[--md-sys-color-success] hover:!bg-[--md-sys-color-success-container-low] active:!bg-[--md-sys-color-success] disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]'
        : color === 'secondary'
        ? 'bg-secondary-container text-black hover:!bg-secondary-container-low active:!bg-secondary-container-pressed disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]'
        : 'bg-secondary-container text-black hover:!bg-secondary-container-low active:!bg-secondary-container-pressed disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]',
      outlined: color === 'error'
        ? 'border border-[--md-sys-color-error] text-[--md-sys-color-error] disabled:!border-[--md-sys-color-outline]/38 disabled:!text-[--md-sys-color-on-surface-variant]'
        : color === 'success'
        ? 'border border-[--md-sys-color-success] text-[--md-sys-color-success] disabled:!border-[--md-sys-color-outline]/38 disabled:!text-[--md-sys-color-on-surface-variant]'
        : color === 'secondary'
        ? 'border border-[--md-sys-color-secondary] text-[--md-sys-color-secondary] disabled:!border-[--md-sys-color-outline]/38 disabled:!text-[--md-sys-color-on-surface-variant]'
        : 'border border-outline text-primary disabled:!border-[--md-sys-color-outline]/38 disabled:!text-[--md-sys-color-on-surface-variant]',
    };

    if (isIconButton) {
      const outlinedSx = iconVariant === 'outlined'
        ? {
            borderWidth: 1,
            borderStyle: 'solid',
            borderColor: color === 'error' ? 'var(--md-sys-color-error)' : 'var(--md-sys-color-outline)',
          }
        : {};
      const shapeSx = {
        borderRadius: iconShape === 'square' ? '0.5rem' : '9999px',
      };
      return (
        <MuiIconButton
          ref={ref as any}
          color={muiColor as MuiIconButtonProps['color']}
          disabled={isDisabled}
          disableRipple
          className={cn(
            'w-10 h-10 flex items-center justify-center',
            iconButtonClasses[iconVariant],
            iconVariant === 'outlined' && (color === 'error'
              ? '!border !border-[--md-sys-color-error]'
              : iconVariant === 'outlined' && color === 'success'
                ? '!border !border-[--md-sys-color-success]'
                : iconVariant === 'outlined' && color === 'secondary'
                  ? '!border !border-[--md-sys-color-secondary]'
                  : '!border !border-[--md-sys-color-outline]'),
            className
          )}
          sx={{
            ...outlinedSx,
            ...shapeSx,
            ...(iconVariant === 'outlined' && color === 'error' ? {
              '&:hover': { backgroundColor: 'rgba(249, 222, 220, 0.25)' },
              '&:active': { backgroundColor: 'rgba(249, 222, 220, 0.50)' }
            } : {}),
            ...(iconVariant === 'outlined' && color === 'success' ? {
              '&:hover': { backgroundColor: 'rgba(194, 242, 206, 0.12)' },
              '&:active': { backgroundColor: 'rgba(194, 242, 206, 0.20)' }
            } : {}),
            ...(iconVariant === 'outlined' && color === 'secondary' ? {
              '&:hover': { backgroundColor: 'rgba(255, 220, 195, 0.12)' },
              '&:active': { backgroundColor: 'rgba(255, 220, 195, 0.20)' }
            } : {}),
            ...(iconVariant === 'outlined' && (!color || color === 'primary') ? {
              '&:hover': { backgroundColor: 'var(--md-sys-color-surface-container)' },
              '&:active': { backgroundColor: 'var(--md-sys-color-surface-container-high)' }
            } : {}),
            ...(iconVariant === 'standard' && color === 'error' ? {
              '&:hover': { backgroundColor: 'rgba(249, 222, 220, 0.12)' },
              '&:active': { backgroundColor: 'rgba(249, 222, 220, 0.20)' }
            } : {}),
            ...(iconVariant === 'standard' && color === 'success' ? {
              '&:hover': { backgroundColor: 'rgba(194, 242, 206, 0.12)' },
              '&:active': { backgroundColor: 'rgba(194, 242, 206, 0.20)' }
            } : {}),
            ...(iconVariant === 'standard' && color === 'secondary' ? {
              '&:hover': { backgroundColor: 'rgba(255, 220, 195, 0.12)' },
              '&:active': { backgroundColor: 'rgba(255, 220, 195, 0.20)' }
            } : {}),
            ...(iconVariant === 'standard' && (!color || color === 'primary') ? {
              '&:hover': { backgroundColor: 'var(--md-sys-color-surface-container)' },
              '&:active': { backgroundColor: 'var(--md-sys-color-surface-container-high)' }
            } : {}),
            ...(props.sx || {})
          }}
          {...props as any}
        >
          {loading ? (
            <CircularProgress size={24} color="inherit" />
          ) : (
            React.isValidElement(children)
              ? React.cloneElement(children as React.ReactElement, { className: cn('w-6 h-6', (children as any)?.props?.className) })
              : children
          )}
        </MuiIconButton>
      );
    }

    const baseClasses = "font-medium transition-all duration-200";
    const sizeClasses = {
      medium: "px-4 py-2 text-label-large"
    };
    const roundedClasses = {
      default: "rounded-lg",
      full: "rounded-full"
    };
    const variantClasses = {
      filled: color === 'secondary'
        ? "bg-secondary text-on-secondary hover:!bg-secondary-hover active:!bg-secondary-pressed disabled:!bg-[#E0E0E0] disabled:!text-[#BDBDBD]"
        : color === 'success'
        ? "bg-[--md-sys-color-success] text-[--md-sys-color-on-success] hover:!bg-[--md-sys-color-success-hover] active:!bg-[--md-sys-color-success-pressed] disabled:!bg-[#E0E0E0] disabled:!text-[#BDBDBD]"
        : color === 'error'
        ? "bg-[--md-sys-color-error] text-[--md-sys-color-on-error] hover:!bg-[--md-sys-color-error-hover] active:!bg-[--md-sys-color-error-pressed] disabled:!bg-[#E0E0E0] disabled:!text-[#BDBDBD]"
        : "bg-primary text-on-primary hover:!bg-primary-hover active:!bg-primary-pressed disabled:!bg-[#E0E0E0] disabled:!text-[#BDBDBD]",
      tonal: color === 'error'
        ? "bg-[--md-sys-color-error-container] text-[--md-sys-color-error] hover:!bg-[--md-sys-color-error-container-low] active:!bg-[--md-sys-color-error] border border-[--md-sys-color-error] disabled:!bg-transparent disabled:!text-[#BDBDBD] disabled:!border-[#E0E0E0]"
        : color === 'success'
        ? "bg-[--md-sys-color-success-container] text-[--md-sys-color-success] hover:!bg-[--md-sys-color-success-container-low] active:!bg-[--md-sys-color-success] border border-[--md-sys-color-success] disabled:!bg-transparent disabled:!text-[#BDBDBD] disabled:!border-[#E0E0E0]"
        : color === 'secondary'
        ? "bg-secondary-container text-black hover:!bg-secondary-container-low active:!bg-secondary-container-pressed border border-[--md-sys-color-secondary] disabled:!bg-transparent disabled:!text-[#BDBDBD] disabled:!border-[#E0E0E0]"
        : "bg-secondary-container text-black hover:!bg-secondary-container-low active:!bg-secondary-container-pressed border border-[--md-sys-color-secondary] disabled:!bg-transparent disabled:!text-[#BDBDBD] disabled:!border-[#E0E0E0]",
      outlined: color === 'error'
        ? "bg-transparent text-[--md-sys-color-error] border border-[--md-sys-color-error] hover:!bg-[--md-sys-color-error-container]/12 active:!bg-[--md-sys-color-error-container]/20 disabled:!border-[#E0E0E0] disabled:!text-[#BDBDBD]"
        : color === 'success'
        ? "bg-transparent text-[--md-sys-color-success] border border-[--md-sys-color-success] hover:!bg-[--md-sys-color-success-container]/12 active:!bg-[--md-sys-color-success-container]/20 disabled:!border-[#E0E0E0] disabled:!text-[#BDBDBD]"
        : "bg-transparent text-primary border border-outline hover:!bg-primary-container/8 active:!bg-primary-container/12 disabled:!border-[#E0E0E0] disabled:!text-[#BDBDBD]",
      text: color === 'error'
        ? "bg-transparent text-[--md-sys-color-error] hover:!bg-[--md-sys-color-error-container]/8 active:!bg-[--md-sys-color-error-container]/12 disabled:!text-[#BDBDBD]"
        : color === 'success'
        ? "bg-transparent text-[--md-sys-color-success] hover:!bg-[--md-sys-color-success-container]/8 active:!bg-[--md-sys-color-success-container]/12 disabled:!text-[#BDBDBD]"
        : "bg-transparent text-primary hover:!bg-primary-container/8 active:!bg-primary-container/12 disabled:!text-[#BDBDBD]",
      elevated: color === 'error'
        ? "bg-[--md-sys-color-error-container] text-[--md-sys-color-error] hover:!bg-[--md-sys-color-error] active:!bg-[--md-sys-color-error] disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]"
        : "bg-surface-container text-primary hover:!bg-surface-container-high active:!bg-surface-container-pressed disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]"
    };

    return (
      <MuiButton
        ref={ref}
        className={cn(
          baseClasses,
          sizeClasses[size],
          roundedClasses[rounded],
          variantClasses[variant],
          className
        )}
        variant={getMuiVariant(variant)}
        color={muiColor}
        size={size}
        disableRipple
        aria-disabled={loading || isDisabled}
        tabIndex={loading ? -1 : props.tabIndex}
        style={{
          ...(loading ? { pointerEvents: 'none' } : {}),
          ...(variant === 'tonal' && color === 'error' ? { 
            border: '1px solid var(--md-sys-color-error)',
            color: 'var(--md-sys-color-error)'
          } : {}),
          ...(variant === 'tonal' && !color ? { 
            border: '1px solid var(--md-sys-color-secondary)',
            color: 'var(--md-sys-color-secondary)'
          } : {}),
          ...(variant === 'tonal' && color === 'secondary' ? { 
            border: '1px solid var(--md-sys-color-secondary)',
            color: 'var(--md-sys-color-secondary)'
          } : {}),
          ...props.style
        }}
        disabled={isDisabled}
        {...props}
      >
        {loading && <CircularProgress size={20} color="inherit" className="mr-2" />}
        {!loading && leftIcon && <span className="mr-2">{leftIcon}</span>}
        {children}
        {!loading && rightIcon && <span className="ml-2">{rightIcon}</span>}
      </MuiButton>
    );
  }
);

Button.displayName = "Button";