import { Container as MuiContainer, type ContainerProps as MuiContainerProps } from '@mui/material';
import React from 'react';

export interface ContainerProps extends MuiContainerProps {
  className?: string;
}

export const Container: React.FC<ContainerProps> = ({ className = '', ...props }) => {
  return (
    <MuiContainer className={className} {...props} />
  );
}; 