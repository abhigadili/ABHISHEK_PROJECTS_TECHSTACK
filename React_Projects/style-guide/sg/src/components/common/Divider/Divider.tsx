import { Divider as MuiDivider, styled } from '@mui/material';
import React from 'react';

interface DividerProps {
  className?: string;
  orientation?: 'horizontal' | 'vertical';
  label?: string;
  labelPosition?: 'start' | 'center' | 'end';
}

const StyledDivider = styled(MuiDivider)(() => ({
  '&.MuiDivider-withChildren': {
    '&::before, &::after': {
      backgroundColor: 'var(--md-sys-color-outline-variant)',
    },
  },
  '& .MuiDivider-wrapper': {
    color: 'var(--md-sys-color-on-surface-variant)',
    fontSize: '0.875rem',
  },
}));

export const Divider: React.FC<DividerProps> = ({
  className,
  orientation = 'horizontal',
  label,
  labelPosition = 'center',
}) => {
  // Map labelPosition to MUI's expected values
  const getTextAlign = (position: string) => {
    switch (position) {
      case 'start': return 'left';
      case 'end': return 'right';
      default: return position;
    }
  };

  if (label) {
    return (
      <StyledDivider
        className={className}
        orientation={orientation}
        textAlign={getTextAlign(labelPosition) as 'left' | 'right' | 'center'}
      >
        {label}
      </StyledDivider>
    );
  }

  return (
    <StyledDivider
      className={className}
      orientation={orientation}
    />
  );
};