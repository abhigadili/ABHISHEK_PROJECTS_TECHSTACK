import { Rating as MuiRating, type RatingProps as MuiRatingProps } from '@mui/material';
import React from 'react';

export interface RatingProps extends MuiRatingProps {
  className?: string;
}

export const Rating: React.FC<RatingProps> = ({ className = '', ...props }) => {
  return (
    <MuiRating
      className={`text-warning ${className}`}
      {...props}
    />
  );
}; 