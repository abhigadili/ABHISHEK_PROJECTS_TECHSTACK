import React from 'react';
import { AppBar as MuiAppBar, Toolbar, type AppBarProps as MuiAppBarProps } from '@mui/material';

export interface AppBarProps extends MuiAppBarProps {
  className?: string;
  children?: React.ReactNode;
}

export const AppBar: React.FC<AppBarProps> = ({ className = '', children, ...props }) => {
  return (
    <MuiAppBar
      className={`bg-surface-container text-on-surface shadow-lg ${className}`}
      position="static"
      {...props}
    >
      <Toolbar className="min-h-[64px] px-4">{children}</Toolbar>
    </MuiAppBar>
  );
}; 