import { Box as MuiBox, type BoxProps as MuiBoxProps } from '@mui/material';
import React from 'react';

export interface BoxProps extends MuiBoxProps {
  className?: string;
}

export const Box: React.FC<BoxProps> = ({ className = '', ...props }) => {
  return (
    <MuiBox
      className={`${className}`}
      {...props}
    />
  );
}; 