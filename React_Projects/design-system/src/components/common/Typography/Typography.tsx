import React from 'react';
import { Typography as MuiTypography, type TypographyProps as MuiTypographyProps } from '@mui/material';

export interface TypographyProps extends MuiTypographyProps {
  className?: string;
}

export const Typography: React.FC<TypographyProps> = ({ className = '', ...props }) => {
  return (
    <MuiTypography
      className={`text-on-surface ${className}`}
      {...props}
    />
  );
}; 