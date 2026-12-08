import { CircularProgress, Button as MuiButton, IconButton as MuiIconButton, type ButtonProps as MuiButtonProps, type IconButtonProps as MuiIconButtonProps } from '@mui/material';
import React from 'react';

import { cn } from '../../../utils/cn';

export interface ButtonProps extends Omit<MuiButtonProps, 'variant' | 'size' | 'color'> {
  variant?: 'filled' | 'tonal' | 'outlined' | 'text' | 'elevated';
  size?: 'medium' | 'icon';
  rounded?: 'default' | 'full';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  loading?: boolean;
  iconVariant?: 'standard' | 'filled' | 'tonal' | 'outlined';
  iconShape?: 'circle' | 'square';
  color?: 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning' | 'inherit';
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
    const muiColor = variant === 'tonal' ? 'secondary' : (color || 'primary');

    // M3 icon button styles
    const iconButtonClasses = {
      standard: color === 'error'
        ? '!text-[--md-sys-color-error] disabled:!bg-transparent disabled:!text-[--md-sys-color-on-surface-variant]'
        : color === 'success'
          ? '!text-[--md-sys-color-success] disabled:!bg-transparent disabled:!text-[--md-sys-color-on-surface-variant]'
          : color === 'secondary'
            ? '!text-[--md-sys-color-secondary] disabled:!bg-transparent disabled:!text-[--md-sys-color-on-surface-variant]'
            : '!text-rds-on-surface disabled:!bg-transparent disabled:!text-[--md-sys-color-outline-variant]',
      filled: color === 'error'
        ? '!bg-[--md-sys-color-error] !text-[--md-sys-color-on-error] hover:!bg-[--md-sys-color-error-hover] active:!bg-[--md-sys-color-error-pressed] disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]'
        : color === 'success'
          ? '!bg-[--md-sys-color-success] !text-[--md-sys-color-on-success] hover:!bg-[--md-sys-color-success-hover] active:!bg-[--md-sys-color-success-pressed] disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]'
          : color === 'secondary'
            ? '!bg-rds-secondary !text-rds-on-secondary hover:!bg-rds-secondary-hover active:!bg-rds-secondary-pressed disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]'
            : '!bg-rds-primary !text-rds-on-primary hover:!bg-rds-primary-hover active:!bg-rds-primary-pressed disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]',
      tonal: color === 'error'
        ? '!bg-[--md-sys-color-error-container] !text-[--md-sys-color-error] hover:!bg-[--md-sys-color-error-container-low] active:!bg-[--md-sys-color-error] disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]'
        : color === 'success'
          ? '!bg-[--md-sys-color-success-container] !text-[--md-sys-color-success] hover:!bg-[--md-sys-color-success-container-low] active:!bg-[--md-sys-color-success] disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]'
          : color === 'secondary'
            ? '!bg-rds-secondary-container !text-rds-on-secondary-container hover:!bg-rds-secondary-container-low active:!bg-rds-secondary-container-pressed disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]'
            : '!bg-rds-secondary-container !text-rds-on-secondary-container hover:!bg-rds-secondary-container-low active:!bg-rds-secondary-container-pressed disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]',
      outlined: color === 'error'
        ? 'border border-[--md-sys-color-error] !text-[--md-sys-color-error] disabled:!border-[--md-sys-color-outline]/38 disabled:!text-[--md-sys-color-on-surface-variant]'
        : color === 'success'
          ? 'border border-[--md-sys-color-success] !text-[--md-sys-color-success] disabled:!border-[--md-sys-color-outline]/38 disabled:!text-[--md-sys-color-on-surface-variant]'
          : color === 'secondary'
            ? 'border border-[--md-sys-color-secondary] !text-[--md-sys-color-secondary] disabled:!border-[--md-sys-color-outline]/38 disabled:!text-[--md-sys-color-on-surface-variant]'
            : 'border border-rds-outline !text-rds-primary disabled:!border-[--md-sys-color-outline]/38 disabled:!text-[--md-sys-color-on-surface-variant]',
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
        borderRadius: iconShape === 'square' ? '4px' : '9999px',
      };
      return (
        <MuiIconButton
          ref={ref as any}
          color={muiColor as MuiIconButtonProps['color']}
          disabled={isDisabled}
          disableRipple
          className={cn(
            'w-9 h-9 flex items-center justify-center',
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
              '&:hover': { backgroundColor: 'color-mix(in srgb, var(--md-sys-color-error-container) 25%, transparent)' },
              '&:active': { backgroundColor: 'color-mix(in srgb, var(--md-sys-color-error-container) 50%, transparent)' }
            } : {}),
            ...(iconVariant === 'outlined' && color === 'success' ? {
              '&:hover': { backgroundColor: 'color-mix(in srgb, var(--md-sys-color-success-container) 12%, transparent)' },
              '&:active': { backgroundColor: 'color-mix(in srgb, var(--md-sys-color-success-container) 20%, transparent)' }
            } : {}),
            ...(iconVariant === 'outlined' && color === 'secondary' ? {
              '&:hover': { backgroundColor: 'color-mix(in srgb, var(--md-sys-color-secondary-container) 12%, transparent)' },
              '&:active': { backgroundColor: 'color-mix(in srgb, var(--md-sys-color-secondary-container) 20%, transparent)' }
            } : {}),
            ...(iconVariant === 'outlined' && (!color || color === 'primary') ? {
              '&:hover': { backgroundColor: 'var(--md-sys-color-surface-container)' },
              '&:active': { backgroundColor: 'var(--md-sys-color-surface-container-high)' }
            } : {}),
            ...(iconVariant === 'standard' && color === 'error' ? {
              '&:hover': { backgroundColor: 'color-mix(in srgb, var(--md-sys-color-error-container) 12%, transparent)' },
              '&:active': { backgroundColor: 'color-mix(in srgb, var(--md-sys-color-error-container) 20%, transparent)' }
            } : {}),
            ...(iconVariant === 'standard' && color === 'success' ? {
              '&:hover': { backgroundColor: 'color-mix(in srgb, var(--md-sys-color-success-container) 12%, transparent)' },
              '&:active': { backgroundColor: 'color-mix(in srgb, var(--md-sys-color-success-container) 20%, transparent)' }
            } : {}),
            ...(iconVariant === 'standard' && color === 'secondary' ? {
              '&:hover': { backgroundColor: 'color-mix(in srgb, var(--md-sys-color-secondary-container) 12%, transparent)' },
              '&:active': { backgroundColor: 'color-mix(in srgb, var(--md-sys-color-secondary-container) 20%, transparent)' }
            } : {}),
            ...(iconVariant === 'standard' && (!color || color === 'primary') ? {
              '&:hover': { backgroundColor: 'var(--md-sys-color-surface-container)' },
              '&:active': { backgroundColor: 'var(--md-sys-color-surface-container-high)' }
            } : {}),
            /* Focus styles for keyboard navigation */
            '&:focus': {
              outline: 'none'
            },
            '&:focus-visible': {
              outline: '2px solid var(--md-sys-color-primary)',
              outlineOffset: '2px',
            },
            ...(props.sx || {})
          }}
          {...props as any}
        >
          {loading ? (
            <CircularProgress size={24} color="inherit" />
          ) : (
            React.isValidElement(children)
              ? React.cloneElement(children as React.ReactElement<any>, { 
                  className: cn('w-6 h-6', (children as any)?.props?.className) 
                } as any)
              : children
          )}
        </MuiIconButton>
      );
    }

    const baseClasses = "font-medium transition-all duration-200 flex items-center justify-center";
    const sizeClasses = {
      medium: "h-9 px-4 text-label-large"
    };
    const roundedClasses = {
      default: "rounded-lg",
      full: "rounded-full"
    };
    const variantClasses = {
      filled: color === 'secondary'
        ? "bg-rds-secondary text-rds-on-secondary hover:!bg-rds-secondary-hover active:!bg-rds-secondary-pressed disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]"
        : color === 'success'
          ? "!bg-[--md-sys-color-success] !text-[--md-sys-color-on-success] hover:!bg-[--md-sys-color-success-hover] active:!bg-[--md-sys-color-success-pressed] disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]"
          : color === 'error'
            ? "!bg-[--md-sys-color-error] !text-[--md-sys-color-on-error] hover:!bg-[--md-sys-color-error-hover] active:!bg-[--md-sys-color-error-pressed] disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]"
            : color === 'warning'
              ? "!bg-[--md-sys-color-warning] !text-[--md-sys-color-on-warning] hover:!bg-[--md-sys-color-warning-hover] active:!bg-[--md-sys-color-warning-pressed] disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]"
              : color === 'info'
                ? "!bg-[--md-sys-color-info] !text-[--md-sys-color-on-info] hover:!bg-[--md-sys-color-info-hover] active:!bg-[--md-sys-color-info-pressed] disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]"
                : "bg-rds-primary text-rds-on-primary hover:!bg-rds-primary-hover active:!bg-rds-primary-pressed disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]",
      tonal: color === 'error'
        ? "!bg-[--md-sys-color-error-container] !text-[--md-sys-color-error] hover:!bg-[--md-sys-color-error-container-low] active:!bg-[--md-sys-color-error] border border-[--md-sys-color-error] disabled:!bg-transparent disabled:!text-[--md-sys-color-on-surface-variant] disabled:!border-[--md-sys-color-outline-variant]"
        : color === 'success'
          ? "!bg-[--md-sys-color-success-container] !text-[--md-sys-color-success] hover:!bg-[--md-sys-color-success-container-low] active:!bg-[--md-sys-color-success] border border-[--md-sys-color-success] disabled:!bg-transparent disabled:!text-[--md-sys-color-on-surface-variant] disabled:!border-[--md-sys-color-outline-variant]"
          : color === 'secondary'
            ? "!bg-rds-secondary-container !text-rds-on-secondary-container hover:!bg-rds-secondary-container-low active:!bg-rds-secondary-container-pressed border border-[--md-sys-color-secondary] disabled:!bg-transparent disabled:!text-[--md-sys-color-on-surface-variant] disabled:!border-[--md-sys-color-outline-variant]"
            : "!bg-rds-secondary-container !text-rds-on-secondary-container hover:!bg-rds-secondary-container-low active:!bg-rds-secondary-container-pressed border border-[--md-sys-color-secondary] disabled:!bg-transparent disabled:!text-[--md-sys-color-on-surface-variant] disabled:!border-[--md-sys-color-outline-variant]",
      outlined: color === 'error'
        ? "bg-transparent text-[--md-sys-color-error] border border-[--md-sys-color-error] hover:!bg-[--md-sys-color-error-container]/12 active:!bg-[--md-sys-color-error-container]/20 disabled:!border-[--md-sys-color-outline-variant] disabled:!text-[--md-sys-color-on-surface-variant]"
        : color === 'success'
          ? "bg-transparent text-[--md-sys-color-success] border border-[--md-sys-color-success] hover:!bg-[--md-sys-color-success-container]/12 active:!bg-[--md-sys-color-success-container]/20 disabled:!border-[--md-sys-color-outline-variant] disabled:!text-[--md-sys-color-on-surface-variant]"
          : "bg-transparent text-rds-primary border border-rds-outline hover:!bg-rds-primary-container/8 active:!bg-rds-primary-container/12 disabled:!border-[--md-sys-color-outline-variant] disabled:!text-[--md-sys-color-on-surface-variant]",
      text: color === 'error'
        ? "bg-transparent text-[--md-sys-color-error] hover:!bg-[--md-sys-color-error-container]/8 active:!bg-[--md-sys-color-error-container]/12 disabled:!text-[--md-sys-color-on-surface-variant]"
        : color === 'success'
          ? "bg-transparent text-[--md-sys-color-success] hover:!bg-[--md-sys-color-success-container]/8 active:!bg-[--md-sys-color-success-container]/12 disabled:!text-[--md-sys-color-on-surface-variant]"
          : "bg-transparent text-rds-primary hover:!bg-rds-primary-container/8 active:!bg-rds-primary-container/12 disabled:!text-[--md-sys-color-on-surface-variant]",
      elevated: color === 'error'
        ? "!bg-[--md-sys-color-error-container] !text-[--md-sys-color-error] hover:!bg-[--md-sys-color-error] active:!bg-[--md-sys-color-error] disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]"
        : "!bg-rds-surface-container !text-rds-primary hover:!bg-rds-surface-container-high active:!bg-rds-surface-container-pressed disabled:!bg-[--md-sys-color-surface-container-high] disabled:!text-[--md-sys-color-on-surface-variant]"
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
        sx={{
          /* Focus styles for keyboard navigation */
          '&:focus': {
            outline: 'none'
          },
          '&:focus-visible': {
            outline: '2px solid var(--md-sys-color-primary)',
            outlineOffset: '2px',
            ...(variant === 'outlined' && {
              boxShadow: '0 0 0 4px color-mix(in srgb, var(--md-sys-color-primary) 12%, transparent)'
            }),
            ...(variant === 'filled' && {
              boxShadow: '0 0 0 4px color-mix(in srgb, var(--md-sys-color-primary) 12%, transparent)'
            }),
            ...(variant === 'tonal' && {
              boxShadow: '0 0 0 4px color-mix(in srgb, var(--md-sys-color-primary) 12%, transparent)'
            }),
            ...(variant === 'elevated' && {
              boxShadow: '0 0 0 4px color-mix(in srgb, var(--md-sys-color-primary) 12%, transparent)'
            }),
            ...(variant === 'text' && {
              boxShadow: '0 0 0 4px color-mix(in srgb, var(--md-sys-color-primary) 12%, transparent)'
            })
          },
          ...(props.sx || {})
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