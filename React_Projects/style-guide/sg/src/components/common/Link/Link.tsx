import { Link as MuiLink, type LinkProps as MuiLinkProps } from '@mui/material';
import React from 'react';

export interface LinkProps extends MuiLinkProps {
  className?: string;
}

export const Link: React.FC<LinkProps> = ({ className = '', ...props }) => {
  return (
    <MuiLink
      className={`text-rds-primary hover:text-rds-primary-hover underline-offset-4 hover:underline transition-colors duration-200 ${className}`}
      {...props}
    />
  );
}; 