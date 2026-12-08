import { Pagination as MuiPagination, type PaginationProps as MuiPaginationProps } from '@mui/material';
import React from 'react';

export interface PaginationProps extends MuiPaginationProps {
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({ className = '', ...props }) => {
  return (
    <MuiPagination
      className={`text-rds-on-surface ${className}`}
      {...props}
    />
  );
}; 