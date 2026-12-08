import React from 'react';
import { Fab as MuiFab, type FabProps as MuiFabProps } from '@mui/material';

export interface FabProps extends MuiFabProps {
  icon: React.ReactNode;
  label?: string;
  className?: string;
}

export const Fab: React.FC<FabProps> = ({ icon, label, className = '', ...props }) => {
  return (
    <MuiFab
      className={`bg-primary text-on-primary hover:bg-primary-hover shadow-lg transition-colors duration-200 ${className}`}
      {...props}
    >
      {icon}
      {label && <span className="ml-2 text-body-medium font-body">{label}</span>}
    </MuiFab>
  );
}; 