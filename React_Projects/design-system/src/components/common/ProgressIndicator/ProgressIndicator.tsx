import React from 'react';
import { LinearProgress, CircularProgress, Box, Typography, styled } from '@mui/material';

export interface ProgressIndicatorProps {
  type?: 'linear' | 'circular' | 'points';
  value?: number;
  maxValue?: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  label?: string;
  color?: 'primary' | 'secondary' | 'success' | 'error' | 'warning' | 'info';
  thickness?: number;
  className?: string;
  showPercentage?: boolean;
  showRemaining?: boolean;
  remainingText?: string;
}

const StyledLinearProgress = styled(LinearProgress)(({ theme, color }) => ({
  borderRadius: '0.25rem',
  height: '0.5rem',
  backgroundColor: 'var(--md-sys-color-surface-container-highest)',
  '& .MuiLinearProgress-bar': {
    backgroundColor: `var(--md-sys-color-${color})`,
    transition: 'transform 0.3s ease',
  },
  '&.size-sm': {
    height: '0.25rem',
  },
  '&.size-md': {
    height: '0.5rem',
  },
  '&.size-lg': {
    height: '0.75rem',
  },
}));

const StyledCircularProgress = styled(CircularProgress)(({ theme, color }) => ({
  color: `var(--md-sys-color-${color})`,
  '&.size-sm': {
    width: '1.5rem !important',
    height: '1.5rem !important',
  },
  '&.size-md': {
    width: '2.5rem !important',
    height: '2.5rem !important',
  },
  '&.size-lg': {
    width: '3.5rem !important',
    height: '3.5rem !important',
  },
}));

const PointsProgressContainer = styled(Box)({
  width: '100%',
});

const PointsProgressBar = styled(LinearProgress)({
  borderRadius: '0.25rem',
  height: '0.5rem',
  backgroundColor: 'var(--md-sys-color-surface-container-highest)',
  '& .MuiLinearProgress-bar': {
    backgroundColor: 'var(--md-sys-color-primary)',
    transition: 'transform 0.3s ease',
  },
});

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  type = 'linear',
  value,
  maxValue,
  size = 'md',
  showLabel = false,
  label,
  color = 'primary',
  thickness,
  className,
  showPercentage = false,
  showRemaining = false,
  remainingText,
}) => {
  const isIndeterminate = value === undefined;
  
  // Size mapping for circular progress
  const circularSizeMap = {
    sm: 24,
    md: 40,
    lg: 56,
  };
  
  // Thickness mapping for circular progress
  const thicknessMap = {
    sm: 2,
    md: 3.6,
    lg: 4.8,
  };
  
  const actualThickness = thickness || thicknessMap[size];

  // Calculate percentage for points progress
  const percentage = maxValue && value ? Math.round((value / maxValue) * 100) : 0;
  const remaining = maxValue && value ? maxValue - value : 0;

  if (type === 'points') {
    return (
      <PointsProgressContainer className={className}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="body2" color="text.secondary">
            {label || 'Current Points'}
          </Typography>
          <Typography variant="body2" color="text.primary" fontWeight="medium">
            {value}/{maxValue}
          </Typography>
        </Box>
        <PointsProgressBar
          variant="determinate"
          value={percentage}
        />
        {showRemaining && (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {remainingText || `${remaining} points until next reward`}
          </Typography>
        )}
      </PointsProgressContainer>
    );
  }

  if (type === 'linear') {
    return (
      <Box className={className} sx={{ width: '100%' }}>
        {showLabel && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2" color="text.secondary">
              {label || (isIndeterminate ? 'Loading...' : 'Progress')}
            </Typography>
            {showPercentage && !isIndeterminate && (
              <Typography variant="body2" color="text.primary">
                {Math.round(value || 0)}%
              </Typography>
            )}
          </Box>
        )}
        <StyledLinearProgress
          variant={isIndeterminate ? 'indeterminate' : 'determinate'}
          value={value}
          color={color}
          className={`size-${size}`}
        />
      </Box>
    );
  }

  // Circular progress
  return (
    <Box className={className} sx={{ display: 'inline-block', textAlign: 'center' }}>
      <StyledCircularProgress
        variant={isIndeterminate ? 'indeterminate' : 'determinate'}
        value={value}
        color={color}
        thickness={actualThickness}
        size={circularSizeMap[size]}
        className={`size-${size}`}
      />
      {showLabel && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {label || (isIndeterminate ? 'Loading...' : `${Math.round(value || 0)}%`)}
        </Typography>
      )}
    </Box>
  );
};