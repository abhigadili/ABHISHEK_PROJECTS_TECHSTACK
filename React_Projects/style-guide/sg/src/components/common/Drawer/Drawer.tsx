import { X } from 'lucide-react';
import React, { useState, useEffect } from 'react';

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  children?: React.ReactNode;
  className?: string;
  title?: string;
  showCloseButton?: boolean;
  showBackdrop?: boolean;
  closeOnBackdropClick?: boolean;
}

export const Drawer: React.FC<DrawerProps> = ({ 
  open, 
  onClose, 
  children, 
  className = '',
  title,
  showCloseButton = true,
  showBackdrop = true,
  closeOnBackdropClick = true
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (open) {
      setIsVisible(true);
      // Add delay before starting animation
      setTimeout(() => setIsAnimating(true), 100);
    } else {
      setIsAnimating(false);
      // Wait for animation to complete before hiding
      setTimeout(() => setIsVisible(false), 500);
    }
  }, [open]);

  // Handle ESC key press to close drawer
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

  if (!isVisible) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (closeOnBackdropClick && e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 !m-0" role="dialog" aria-modal="true" aria-labelledby={title ? "drawer-title" : undefined}>
      {/* Backdrop */}
      {showBackdrop && (
        <div 
          className={`absolute inset-0 bg-black/50 transition-opacity duration-500 ease-in-out ${
            isAnimating ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={handleBackdropClick} 
        />
      )}
      
      {/* Drawer */}
      <div className={`absolute top-0 right-0 h-screen min-w-[500px] w-80 bg-[--md-sys-color-surface] shadow-xl transform transition-all duration-500 ease-out flex flex-col ${
        isAnimating ? 'translate-x-0' : 'translate-x-full'
      } ${className}`}>
        {/* Header */}
        {title && (
          <div className="flex items-center justify-between p-4 border-b border-[--md-sys-color-outline-variant] flex-shrink-0">
            <h3 id="drawer-title" className="text-lg font-medium text-[--md-sys-color-on-surface]">{title}</h3>
            {showCloseButton && (
              <button
                onClick={onClose}
                className="p-1 hover:bg-[--md-sys-color-surface-container] rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-[--md-sys-color-on-surface-variant]" />
              </button>
            )}
          </div>
        )}
        
        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-4">
          {children}
        </div>
      </div>
    </div>
  );
}; 