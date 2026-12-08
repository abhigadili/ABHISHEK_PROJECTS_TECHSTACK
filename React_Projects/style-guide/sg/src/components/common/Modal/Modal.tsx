import { Modal as MuiModal, Box } from '@mui/material';
import { X } from 'lucide-react';
import React from 'react';

import { Button } from '../Button/Button';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  fullWidth?: boolean;
  className?: string;
  showCloseButton?: boolean;
  showBackdrop?: boolean;
  closeOnBackdropClick?: boolean;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  children,
  maxWidth = 'md',
  fullWidth = false,
  className = '',
  showCloseButton = true,
  showBackdrop = true,
  closeOnBackdropClick = true,
}) => {
  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (closeOnBackdropClick && e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <MuiModal
      open={open}
      onClose={onClose}
      disableEscapeKeyDown={!closeOnBackdropClick}
      disableAutoFocus
      disableRestoreFocus
      disableScrollLock={false}
      keepMounted={false}
      slotProps={{
        backdrop: {
          onClick: showBackdrop && closeOnBackdropClick ? handleBackdropClick : undefined,
          style: {
            backgroundColor: showBackdrop ? 'var(--md-sys-color-scrim)' : 'transparent',
          },
        },
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: fullWidth ? '100%' : 'auto',
          maxWidth: fullWidth ? '100%' : '90vw',
          outline: 'none',
        }}
        className={`${fullWidth ? 'w-full' : maxWidthClasses[maxWidth]} ${className}`}
      >
        <div
          className="relative transform overflow-hidden rounded-lg shadow-2xl transition-all bg-[--md-sys-color-surface]"
          style={{
            fontSize: '2px',
            boxShadow: 'var(--md-sys-elevation-3)',
            borderRadius: '8px'
          }}
        >
          {/* Header */}
          {title && (
            <div className="flex items-center justify-between border-b border-[--md-sys-color-outline-variant] px-6 py-4">
              <h3 className="text-xl font-medium text-[--md-sys-color-on-surface]">{title}</h3>
              {showCloseButton && (
                <Button
                  variant="text"
                  size="icon"
                  onClick={onClose}
                  className="p-2"
                >
                  <X className="w-5 h-5" />
                </Button>
              )}
            </div>
          )}

          {/* Content */}
          <div className="px-6 py-4 text-[--md-sys-color-on-surface]">{children}</div>
        </div>
      </Box>
    </MuiModal>
  );
}; 