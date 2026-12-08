import React from 'react';
import { Drawer as MuiDrawer, type DrawerProps as MuiDrawerProps } from '@mui/material';

export interface DrawerProps extends MuiDrawerProps {
  className?: string;
  children?: React.ReactNode;
}

export const Drawer: React.FC<DrawerProps> = ({ className = '', children, ...props }) => {
  return (
    <MuiDrawer
      className={`bg-surface-container text-on-surface shadow-lg ${className}`}
      {...props}
    >
      {children}
    </MuiDrawer>
  );
}; 