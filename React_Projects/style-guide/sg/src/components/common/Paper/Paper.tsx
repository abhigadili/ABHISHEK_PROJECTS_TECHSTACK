import { Paper as MuiPaper, type PaperProps as MuiPaperProps } from '@mui/material';
import React from 'react';

export interface PaperProps extends MuiPaperProps {
  className?: string;
}

export const Paper: React.FC<PaperProps> = ({ className = '', ...props }) => {
  return (
    <MuiPaper
      className={`text-rds-on-surface shadow-lg rounded-lg ${className}`}
      {...props}
    />
  );
}; 