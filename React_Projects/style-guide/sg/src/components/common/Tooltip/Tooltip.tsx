import { Tooltip as MuiTooltip } from '@mui/material';
import React from 'react';

interface TooltipProps {
  title: string;
  children: React.ReactElement;
  placement?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
  enterDelay?: number;
  enterNextDelay?: number;
  leaveDelay?: number;
}

export const Tooltip: React.FC<TooltipProps> = ({ 
  title, 
  children, 
  placement = 'top',
  className = '',
  enterDelay = 400,
  enterNextDelay = 400,
  leaveDelay = 400
}) => {
  return (
    <MuiTooltip 
      title={title} 
      placement={placement}
      className={className}
      enterDelay={enterDelay}
      enterNextDelay={enterNextDelay}
      leaveDelay={leaveDelay}
      disableInteractive={false}
      arrow={false}
      componentsProps={{
        tooltip: {
          sx: {
            fontSize: '0.75rem',
            padding: '4px 8px',
            minHeight: 'auto',
            '& .MuiTooltip-arrow': {
              fontSize: '0.75rem',
            }
          }
        }
      }}
    >
      {children}
    </MuiTooltip>
  );
}; 