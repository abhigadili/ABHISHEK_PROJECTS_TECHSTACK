import { Fab as MuiFab, type FabProps as MuiFabProps } from '@mui/material';
import React from 'react';

export interface FabProps extends MuiFabProps {
  icon: React.ReactNode;
  label?: string;
  className?: string;
}

export const Fab: React.FC<FabProps> = ({ icon, label, className = '', ...props }) => {
  return (
    <MuiFab
      className={`!bg-rds-primary !text-rds-on-primary hover:!bg-rds-primary-hover shadow-lg transition-colors duration-200 ${className}`}
      {...props}
    >
      {icon}
      {label && <span className="ml-2 text-body-medium font-body">{label}</span>}
    </MuiFab>
  );
}; 