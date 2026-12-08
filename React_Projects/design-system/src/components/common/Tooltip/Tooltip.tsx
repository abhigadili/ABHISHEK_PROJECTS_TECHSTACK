import React from 'react';
import { Tooltip as MuiTooltip, type TooltipProps as MuiTooltipProps } from '@mui/material';

export interface TooltipProps extends MuiTooltipProps {
  className?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({ className = '', children, ...props }) => {
  return (
    <MuiTooltip
      placement="top"
      slotProps={{
        tooltip: {
          sx: {
            maxWidth: 500,
            lineHeight: 1.3,
          }
        }
      }}
      {...props}
    >
      <span className={className}>{children}</span>
    </MuiTooltip>
  );
}; 