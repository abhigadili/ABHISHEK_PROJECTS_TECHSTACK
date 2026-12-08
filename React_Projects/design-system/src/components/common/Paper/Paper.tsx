import React from 'react';
import { Paper as MuiPaper, type PaperProps as MuiPaperProps } from '@mui/material';

export interface PaperProps extends MuiPaperProps {
  className?: string;
}

export const Paper: React.FC<PaperProps> = ({ className = '', ...props }) => {
  return (
    <MuiPaper
      className={`bg-surface-container text-on-surface shadow-lg rounded-lg ${className}`}
      {...props}
    />
  );
}; 