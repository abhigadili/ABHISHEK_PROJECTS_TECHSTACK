import React from 'react';
import { Skeleton as MuiSkeleton, type SkeletonProps as MuiSkeletonProps } from '@mui/material';

export interface SkeletonProps extends MuiSkeletonProps {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '', ...props }) => {
  return (
    <MuiSkeleton
      className={`bg-surface-container-high animate-pulse ${className}`}
      {...props}
    />
  );
}; 