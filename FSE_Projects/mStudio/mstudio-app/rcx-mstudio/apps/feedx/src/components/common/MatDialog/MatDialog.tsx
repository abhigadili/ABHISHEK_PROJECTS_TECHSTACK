import { Modal } from '@lm-org/rds';
import React, { ReactNode, ComponentType, useEffect, useState } from 'react';

// Keep the DialogRef class for backward compatibility
export class DialogRef<T = any> {
  private subscribers: ((result: T) => void)[] = [];
  private result: T | undefined;
  private closed = false;

  close(result?: T) {
    this.result = result;
    this.closed = true;
    this.subscribers.forEach(callback => callback(result as T));
  }

  isDialogClose() {
    return !!this.closed;
  }
}

interface MatDialogProps {
  isOpen: boolean;
  onClose: (result?: any) => void;
  className?: string;
  width?: string;
  minWidth?: string;
  height?: string;
  minHeight?: string;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' ;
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
  className,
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
  closeWhenBackdropClick = false,
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleClose = (result?: any) => {
    onClose(result);
    if (!result && data?.cancelAction) {
      data.cancelAction();
    }
    dialogRef.close(result);
  };

  // Pass data to the content component
  const contentWithData = Component ? (
    <Component data={data} onClose={handleClose} dialogRef={dialogRef} />
  ) : (
    React.Children.map(children, child => {
      if (React.isValidElement(child)) {
        return React.cloneElement(child, {
          ...data,
          onClose: handleClose,
          dialogRef,
        });
      }
      return child;
    })
  );

  return (
      <Modal
        open={isOpen}
        onClose={() => handleClose()}
        title={title}
        maxWidth={maxWidth || '2xl'}
        className={`w-full ${className}`}
      >
        <div className="space-y-4">
          <div className="modal-content px-1 sm:px-1">
            {contentWithData}
          </div>
        </div>
      </Modal>
  );
};

export default MatDialog;
