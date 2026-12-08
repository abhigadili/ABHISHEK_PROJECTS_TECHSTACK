import { X } from 'lucide-react';
import React, { useEffect } from 'react';

import { Button } from '../Button';


interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  minWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  width?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  fullWidth?: boolean;
  className?: string;
  closeOnBackdropClick?: boolean;
}

export const Dialog: React.FC<DialogProps> = ({
  open,
  onClose,
  title,
  children,
  maxWidth = 'md',

  fullWidth = false,
  className = '',
  width = 'md',
  closeOnBackdropClick = true,
}) => {
  {/* Handle ESC key press to close dialog */}
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && open) {
        onClose();
      }
    };

    if (open) {
      document.addEventListener('keydown', handleEscKey);
    }

    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  };


  const widthClasses = {
    sm: 'w-80',
    md: 'w-96',
    lg: 'w-[32rem]',
    xl: 'w-[36rem]',
    '2xl': 'w-[42rem]',
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen p-4">
        {/* Backdrop */}
        <div
          role="presentation"
          className="fixed inset-0 transition-opacity bg-black/50"
          onClick={closeOnBackdropClick ? onClose : undefined}
        />

        {/* Dialog */}
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? "dialog-title" : undefined}
          className={`relative transform overflow-hidden rounded-lg shadow-2xl transition-all ${fullWidth ? 'w-full' : `${maxWidthClasses[maxWidth]} ${widthClasses[width]}`
            } ${className} bg-[--md-sys-color-surface]`}
          style={{ boxShadow: 'var(--md-sys-elevation-3)', borderRadius: '8px' }}
        >
          {/* Header */}
          {title && (
            <div className="flex items-center justify-between border-b border-[--md-sys-color-outline-variant] px-6 py-4">
              <h3 id="dialog-title" className="text-xl font-medium text-[--md-sys-color-on-surface]">{title}</h3>
              <Button
                variant="text"
                size="icon"
                onClick={onClose}
                className="p-2"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
          )}

          {/* Content */}
          <div className="px-6 py-4 text-[--md-sys-color-on-surface] overflow-y-auto max-h-[70vh]">{children}</div>
        </div>
      </div>
    </div>
  );
}; 