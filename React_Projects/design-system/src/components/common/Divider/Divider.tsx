import React from 'react';
import { Divider as MuiDivider, styled } from '@mui/material';

interface DividerProps {
  className?: string;
  orientation?: 'horizontal' | 'vertical';
  label?: string;
  labelPosition?: 'start' | 'center' | 'end';
}

const StyledDivider = styled(MuiDivider)(({ theme }) => ({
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
  if (label) {
    return (
      <StyledDivider
        className={className}
        orientation={orientation}
        textAlign={labelPosition}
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