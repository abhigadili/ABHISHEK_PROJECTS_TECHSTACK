import { Skeleton as MuiSkeleton, type SkeletonProps as MuiSkeletonProps } from '@mui/material';
import React from 'react';

export interface SkeletonProps extends MuiSkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '', ...props }) => {
  return (
    <MuiSkeleton
      className={`bg-rds-surface-container-high animate-pulse ${className}`}
      {...props}
    />
  );
}; 