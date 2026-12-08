import React from 'react';
import { BottomNavigation as MuiBottomNavigation, BottomNavigationAction, type BottomNavigationProps as MuiBottomNavigationProps } from '@mui/material';

export interface BottomNavigationActionItem {
  label: string;
  icon: React.ReactNode;
  value: string;
  disabled?: boolean;
}

export interface BottomNavigationProps extends Omit<MuiBottomNavigationProps, 'onChange'> {
  value: string;
  onChange: (value: string) => void;
  actions: BottomNavigationActionItem[];
  className?: string;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({ value, onChange, actions, className = '', ...props }) => {
  return (
    <MuiBottomNavigation
      value={value}
      onChange={(_, v) => onChange(v)}
      className={`fixed bottom-0 left-0 right-0 bg-surface-container text-on-surface shadow-lg ${className}`}
      {...props}
    >
      {actions.map((action) => (
        <BottomNavigationAction
          key={action.value}
          label={action.label}
          icon={action.icon}
          value={action.value}
          disabled={action.disabled}
          className="text-on-surface-variant hover:text-primary transition-colors duration-200"
        />
      ))}
    </MuiBottomNavigation>
  );
}; 