import React from 'react';
import { Pagination as MuiPagination, type PaginationProps as MuiPaginationProps } from '@mui/material';

export interface PaginationProps extends MuiPaginationProps {
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({ className = '', ...props }) => {
  return (
    <MuiPagination
      className={`text-on-surface ${className}`}
      {...props}
    />
  );
}; 