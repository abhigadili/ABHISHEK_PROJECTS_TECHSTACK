import React from 'react';
import { Alert as MuiAlert, type AlertProps as MuiAlertProps, styled } from '@mui/material';
import { Info, CheckCircle, Warning, Error as ErrorIcon } from '@mui/icons-material';

export interface AlertProps extends Omit<MuiAlertProps, 'severity'> {
  type?: 'info' | 'success' | 'warning' | 'error';
  children: React.ReactNode;
  className?: string;
}

const StyledAlert = styled(MuiAlert)(({ theme }) => ({
  borderRadius: theme.shape.borderRadius,
  padding: theme.spacing(1.5, 2),
  '&.MuiAlert-standardInfo': {
    backgroundColor: 'var(--md-sys-color-info-container)',
    color: 'var(--md-sys-color-on-info-container)',
    border: '1px solid var(--md-sys-color-info)',
  },
  '&.MuiAlert-standardSuccess': {
    backgroundColor: 'var(--md-sys-color-success-container)',
    color: 'var(--md-sys-color-on-success-container)',
    border: '1px solid var(--md-sys-color-success)',
  },
  '&.MuiAlert-standardWarning': {
    backgroundColor: 'var(--md-sys-color-warning-container)',
    color: 'var(--md-sys-color-on-warning-container)',
    border: '1px solid var(--md-sys-color-warning)',
  },
  '&.MuiAlert-standardError': {
    backgroundColor: 'var(--md-sys-color-error-container)',
    color: 'var(--md-sys-color-on-error-container)',
    border: '1px solid var(--md-sys-color-error)',
  },
}));

export const Alert: React.FC<AlertProps> = ({
  type = 'info',
  children,
  className = '',
  ...props
}) => {
  // Map type to MUI severity
  const severity = type as 'info' | 'success' | 'warning' | 'error';

  // Map icon based on type
  const iconMapping = {
    info: <Info />,
    success: <CheckCircle />,
    warning: <Warning />,
    error: <ErrorIcon />,
  };

  return (
    <StyledAlert
      severity={severity}
      iconMapping={iconMapping}
      className={className}
      {...props}
    >
      {children}
    </StyledAlert>
  );
};

export default Alert;