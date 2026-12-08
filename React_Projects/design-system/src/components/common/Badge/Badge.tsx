import React from 'react';
import { Badge as MuiBadge, type BadgeProps as MuiBadgeProps, styled } from '@mui/material';

export interface BadgeProps extends Omit<MuiBadgeProps, 'color' | 'badgeContent' | 'content'> {
  content: React.ReactNode;
  color?: 'primary' | 'secondary' | 'error' | 'success' | 'warning' | 'info';
  max?: number;
  showZero?: boolean;
  overlap?: 'rectangular' | 'circular';
  variant?: 'standard' | 'dot';
  anchorOrigin?: {
    vertical: 'top' | 'bottom';
    horizontal: 'left' | 'right';
  };
  className?: string;
  children: React.ReactNode;
}

const StyledBadge = styled(MuiBadge)(({ theme }) => ({
  '& .MuiBadge-badge': {
    fontWeight: 500,
    fontSize: '12px',
    lineHeight: '16px',
    letterSpacing: '0.5px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '10px',
    minWidth: '20px',
    height: '20px',
    padding: '0 6px',
    boxShadow: '0px 1px 2px 0px rgba(0,0,0,0.08)',
    zIndex: 1,
  },
  '& .MuiBadge-dot': {
    height: '8px !important',
    minWidth: '8px !important',
    width: '8px !important',
    padding: '0 !important',
    borderRadius: '50% !important',
    boxShadow: '0px 1px 2px 0px rgba(0,0,0,0.08)',
  },
  '& .MuiBadge-colorPrimary': {
    backgroundColor: 'var(--md-sys-color-primary)',
    color: 'var(--md-sys-color-on-primary)',
  },
  '& .MuiBadge-colorSecondary': {
    backgroundColor: 'var(--md-sys-color-secondary)',
    color: 'var(--md-sys-color-on-secondary)',
  },
  '& .MuiBadge-colorError': {
    backgroundColor: 'var(--md-sys-color-error)',
    color: 'var(--md-sys-color-on-error)',
  },
  '& .MuiBadge-colorSuccess': {
    backgroundColor: 'var(--md-sys-color-success)',
    color: 'var(--md-sys-color-on-success)',
  },
  '& .MuiBadge-colorWarning': {
    backgroundColor: 'var(--md-sys-color-warning)',
    color: 'var(--md-sys-color-on-warning)',
  },
  '& .MuiBadge-colorInfo': {
    backgroundColor: 'var(--md-sys-color-info)',
    color: 'var(--md-sys-color-on-info)',
  },
}));

export const Badge: React.FC<BadgeProps> = ({
  content,
  max = 99,
  showZero = false,
  overlap = 'rectangular',
  variant = 'standard',
  anchorOrigin = { vertical: 'top', horizontal: 'right' },
  className,
  children,
  ...props
}) => {
  return (
    <StyledBadge
      badgeContent={content}
      max={max}
      showZero={showZero}
      overlap={overlap}
      variant={variant}
      anchorOrigin={anchorOrigin}
      className={className}
      {...props}
    >
      {children}
    </StyledBadge>
  );
};