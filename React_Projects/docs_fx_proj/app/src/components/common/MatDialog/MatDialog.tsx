import React, { useEffect, useState, ReactNode, ComponentType } from 'react';

// Simple Observable-like implementation for afterClosed
export class DialogRef<T = any> {
  private subscribers: ((result: T) => void)[] = [];
  private result: T | undefined;
  private closed = false;

  close(result?: T) {
    this.result = result;
    this.closed = true;
    this.subscribers.forEach(callback => callback(result as T));
  }

  afterClosed() {
    return {
      subscribe: (callback: (result: T) => void) => {
        if (callback) {
          if (this.closed && this.result !== undefined) {
            callback(this.result);
          } else {
            this.subscribers.push(callback);
          }
        }

        // Return subscription object with unsubscribe method
        return {
          unsubscribe: () => {
            this.subscribers = this.subscribers.filter(cb => cb !== callback);
          }
        };
      }
    };
  }

  isDialogClose() {
    return !!this.closed;
  }
}

interface MatDialogProps {
  isOpen: boolean;
  onClose: (result?: any) => void;
  width?: string;
  minWidth?: string;
  height?: string;
  minHeight?: string;
  maxWidth?: string;
  maxHeight?: string;
  title?: string;
  data?: any;
  children?: ReactNode;
  component?: ComponentType<any>;
  dialogRef: DialogRef;
  closeWhenBackdropClick?: boolean;
}

const MatDialog: React.FC<MatDialogProps> = ({
  isOpen,
  onClose,
  width,
  minWidth,
  height,
  minHeight,
  maxWidth,
  maxHeight,
  title,
  data,
  children,
  component: Component,
  dialogRef,
  closeWhenBackdropClick = false
}) => {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen && !isAnimating) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && closeWhenBackdropClick) {
      handleClose();
    }
  };

  const handleClose = (result?: any) => {
    setIsAnimating(false);
    onClose(result);
    dialogRef.close(result);
  };

  // Create a style object for the dialog container based on provided dimensions
  const dialogStyles: React.CSSProperties = {
    width: width || 'auto',
    minWidth: minWidth || '',
    height: height || 'auto',
    minHeight: minHeight || '',
    maxWidth: maxWidth || '90vw',
    maxHeight: maxHeight || '90vh'
  };

  // Pass data to the content component
  const contentWithData = Component
    ? <Component data={data} onClose={handleClose} dialogRef={dialogRef} />
    : React.Children.map(children, child => {
      if (React.isValidElement(child)) {
        return React.cloneElement(child, { ...data, onClose: handleClose, dialogRef });
      }
      return child;
    });

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#00000060] bg-opacity-50 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'
        }`}
      onClick={handleBackdropClick}
      aria-modal="true"
      role="dialog"
    >
      <div
        className={`
          bg-white dark:bg-gray-800 rounded-lg shadow-xl overflow-hidden 
          transform transition-all duration-300
          ${isOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}
        `}
        style={dialogStyles}
        onClick={e => e.stopPropagation()}
      >
        {title && (
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                {title}
              </h3>
              <button
                type="button"
                onClick={() => handleClose()}
                className="text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-800"
              >
                <span className="sr-only">Close</span>
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        )}

        <div className="px-6 py-4 overflow-auto" style={{ maxHeight: dialogStyles.maxHeight }}>
          {contentWithData}
        </div>
      </div>
    </div>
  );
};

export default MatDialog;