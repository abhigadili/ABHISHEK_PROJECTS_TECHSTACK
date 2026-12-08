import React from 'react';
import { Slider as MuiSlider, type SliderProps as MuiSliderProps } from '@mui/material';

export interface SliderProps extends MuiSliderProps {
  className?: string;
}

export const Slider: React.FC<SliderProps> = ({ className = '', ...props }) => {
  return (
    <MuiSlider
      className={`text-primary ${className}`}
      {...props}
    />
  );
}; 