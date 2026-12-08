import { Slider as MuiSlider, type SliderProps as MuiSliderProps } from '@mui/material';
import React from 'react';

export interface SliderProps extends MuiSliderProps {
  className?: string;
}

export const Slider: React.FC<SliderProps> = ({ className = '', ...props }) => {
  return (
    <MuiSlider
      className={`text-rds-primary ${className}`}
      {...props}
    />
  );
}; 