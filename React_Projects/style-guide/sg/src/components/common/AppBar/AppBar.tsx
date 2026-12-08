import { AppBar as MuiAppBar, Toolbar, type AppBarProps as MuiAppBarProps } from '@mui/material';
import React from 'react';

export interface AppBarProps extends MuiAppBarProps {
  className?: string;
  children?: React.ReactNode;
}

export const AppBar: React.FC<AppBarProps> = ({ className = '', children, ...props }) => {
  return (
    <MuiAppBar
      className={`bg-rds-surface-container text-rds-on-surface shadow-lg ${className}`}
      position="static"
      {...props}
    >
      <Toolbar className="min-h-[64px] px-4">{children}</Toolbar>
    </MuiAppBar>
  );
}; 