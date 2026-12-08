import { ToggleButton as MuiToggleButton, ToggleButtonGroup as MuiToggleButtonGroup, type ToggleButtonProps as MuiToggleButtonProps, type ToggleButtonGroupProps as MuiToggleButtonGroupProps } from '@mui/material';
import React from 'react';

export interface ToggleButtonProps extends MuiToggleButtonProps {
  value: string;
  selected: boolean;
  onChange: (event: React.MouseEvent<HTMLElement>, value: string) => void;
  children: React.ReactNode;
  className?: string;
}

export const ToggleButton: React.FC<ToggleButtonProps> = ({ value, selected, onChange, children, className = '', ...props }) => {
  return (
    <MuiToggleButton
      value={value}
      selected={selected}
      onChange={onChange}
      disableRipple
      className={`focus:outline-none focus:ring-0 ${className}`}
      {...props}
    >
      {children}
    </MuiToggleButton>
  );
};

export interface ToggleButtonGroupProps extends MuiToggleButtonGroupProps {
  className?: string;
}

export const ToggleButtonGroup: React.FC<ToggleButtonGroupProps> = ({ children, className = '', ...props }) => {
  return (
    <MuiToggleButtonGroup
      className={`bg-rds-surface-container rounded-lg ${className}`}
      {...props}
    >
      {children}
    </MuiToggleButtonGroup>
  );
}; 