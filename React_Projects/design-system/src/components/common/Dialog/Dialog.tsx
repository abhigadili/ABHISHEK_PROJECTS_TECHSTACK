import React from 'react';
import { X } from 'lucide-react';
import { Button } from '../Button';
import { useTheme } from './../../../theme/ThemProvider';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  minWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  fullWidth?: boolean;
  className?: string;
}

export const Dialog: React.FC<DialogProps> = ({
  open,
  onClose,
  title,
  children,
  maxWidth = 'md',
  minWidth = 'md',
  fullWidth = false,
  className = '',
}) => {
  const { isDarkMode } = useTheme();

  if (!open) return null;

  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  };
  const minWidthClasses = {
    sm: 'min-w-sm',
    md: 'min-w-md',
    lg: 'min-w-lg',
    xl: 'min-w-xl',
    '2xl': 'min-w-2xl',
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen p-4">
        {/* Backdrop */}
        <div
          className="fixed inset-0 transition-opacity bg-black/50"
          onClick={onClose}
        />

        {/* Dialog */}
        <div
          className={`min-w-[400px] relative transform overflow-hidden rounded-2xl shadow-2xl transition-all ${fullWidth ? 'w-full' : maxWidthClasses[maxWidth] + ' ' + minWidthClasses[minWidth]
            } ${className} ${isDarkMode
              ? 'bg-[--md-sys-color-surface]'
              : 'bg-white'
            }`}
          style={{ fontSize: '2px', boxShadow: '0 8px 32px rgba(0,0,0,0.24), 0 1.5px 6px rgba(0,0,0,0.12)', borderRadius: '1.25rem' }}
        >
          {/* Header */}
          {title && (
            <div className="flex items-center justify-between border-b border-[--md-sys-color-outline-variant] px-6 py-4">
              <h3 className="text-xl font-medium text-[--md-sys-color-on-surface]">{title}</h3>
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
          <div className="px-6 py-4 text-[--md-sys-color-on-surface]">{children}</div>
        </div>
      </div>
    </div>
  );
}; 