import { SpeedDial as MuiSpeedDial, SpeedDialAction, SpeedDialIcon, type SpeedDialProps as MuiSpeedDialProps } from '@mui/material';
import React from 'react';

export interface SpeedDialActionItem {
  icon: React.ReactNode;
  name: string;
  onClick: () => void;
}

export interface SpeedDialProps extends MuiSpeedDialProps {
  actions: SpeedDialActionItem[];
  className?: string;
}

export const SpeedDial: React.FC<SpeedDialProps> = ({ actions, className = '', ...props }) => {
  return (
    <MuiSpeedDial
      icon={<SpeedDialIcon />}
      className={`fixed bottom-4 right-4 ${className}`}
      {...props}
    >
      {actions.map((action) => (
        <SpeedDialAction
          key={action.name}
          icon={action.icon}
          tooltipTitle={action.name}
          onClick={action.onClick}
          className="bg-rds-surface-container text-rds-on-surface hover:bg-rds-surface-container-high transition-colors duration-200"
        />
      ))}
    </MuiSpeedDial>
  );
}; 