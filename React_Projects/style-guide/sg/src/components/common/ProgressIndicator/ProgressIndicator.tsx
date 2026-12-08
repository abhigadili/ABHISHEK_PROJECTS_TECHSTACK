import { Box, CircularProgress, LinearProgress, Typography, styled } from '@mui/material';
import React from 'react';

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
  borderRadius: '8px',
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
  borderRadius: '8px',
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

  // Helper function to clamp values to valid ranges
  const clampValue = (val: number, min: number, max: number): number => {
    return Math.min(Math.max(val, min), max);
  };

  // Calculate and clamp percentage values for consistent behavior
  let clampedValue: number;
  let percentage: number;
  let remaining: number;

  if (type === 'points') {
    // For points progress, clamp value to maxValue range
    if (maxValue && value !== undefined) {
      clampedValue = clampValue(value, 0, maxValue);
      percentage = Math.round((clampedValue / maxValue) * 100);
      remaining = maxValue - clampedValue;
    } else {
      clampedValue = 0;
      percentage = 0;
      remaining = maxValue || 0;
    }
  } else {
    // For linear and circular progress, clamp value to 0-100 range
    if (value !== undefined) {
      clampedValue = clampValue(value, 0, 100);
      percentage = Math.round(clampedValue);
      remaining = 100 - clampedValue;
    } else {
      clampedValue = 0;
      percentage = 0;
      remaining = 100;
    }
  }

  if (type === 'points') {
    return (
      <PointsProgressContainer className={className}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="body2" color="text.secondary">
            {label || 'Current Points'}
          </Typography>
          <Typography variant="body2" color="text.primary" fontWeight="medium">
            {clampedValue}/{maxValue}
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
                {percentage}%
              </Typography>
            )}
          </Box>
        )}
        <StyledLinearProgress
          variant={isIndeterminate ? 'indeterminate' : 'determinate'}
          value={percentage}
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
        value={percentage}
        color={color}
        thickness={actualThickness}
        size={circularSizeMap[size]}
        className={`size-${size}`}
      />
      {showLabel && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {label || (isIndeterminate ? 'Loading...' : `${percentage}%`)}
        </Typography>
      )}
    </Box>
  );
};