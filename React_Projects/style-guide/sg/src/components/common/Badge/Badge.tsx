import { Badge as MuiBadge, type BadgeProps as MuiBadgeProps, styled } from '@mui/material';
import React from 'react';

export interface BadgeProps {
  content?: React.ReactNode;
  badgeContent?: React.ReactNode;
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
  children?: React.ReactNode;
  sx?: MuiBadgeProps['sx'];
  invisible?: boolean;
}

const StyledBadge = styled(MuiBadge)(({ theme }) => ({
  '& .MuiBadge-badge': {
    fontWeight: 500,
    fontSize: '11px',
    lineHeight: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '9999px',
    minWidth: '18px',
    height: '18px',
    padding: '0 5px',
    zIndex: 1,
  },
  '& .MuiBadge-dot': {
    height: '8px !important',
    minWidth: '8px !important',
    width: '8px !important',
    padding: '0 !important',
    borderRadius: '50% !important',
    boxShadow: '0px 1px 2px 0px var(--md-sys-color-shadow)',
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
  badgeContent,
  color = 'primary',
  max = 99,
  showZero = false,
  overlap = 'rectangular',
  variant = 'standard',
  anchorOrigin = { vertical: 'top', horizontal: 'right' },
  className,
  children,
  ...props
}) => {
  // Support both 'content' and 'badgeContent' props
  const badgeValue = content ?? badgeContent;

  return (
    <StyledBadge
      badgeContent={badgeValue}
      color={color}
      max={max}
      showZero={showZero}
      overlap={overlap}
      variant={variant}
      anchorOrigin={anchorOrigin}
      className={className || ''}
      {...props}
    >
      {children}
    </StyledBadge>
  );
};