import React, {
  useState,
  ReactNode,
  ComponentType,
  createContext,
  useContext,
} from 'react';
import ReactDOM from 'react-dom';
import MatDialog, { DialogRef } from './MatDialog';

interface DialogOptions {
  component?: ComponentType<any>;
  children?: ReactNode;
  data?: any;
  title?: string;
  className?: string;
  width?: string;
  minWidth?: string;
  height?: string;
  minHeight?: string;
  maxWidth?: string;
  maxHeight?: string;
  closeWhenBackdropClick?: boolean;
}

interface MatDialogContextType {
  open: <T = any>(options: DialogOptions) => DialogRef<T>;
}

const MatDialogContext = createContext<MatDialogContextType | null>(null);

export const MatDialogProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [dialogs, setDialogs] = useState<Map<string, any>>(new Map());

  const open = <T = any,>(options: DialogOptions): DialogRef<T> => {
    const id = `dialog-${Date.now()}-${Math.random()}`;
    const dialogRef = new DialogRef<T>();

    const closeDialog = (result?: T) => {
      setDialogs(prev => {
        const newDialogs = new Map(prev);
        const dialog = newDialogs.get(id);
        if (dialog) {
          dialog.isOpen = false;
          newDialogs.set(id, { ...dialog });

          // Remove dialog after animation completes
          setTimeout(() => {
            setDialogs(current => {
              const updated = new Map(current);
              updated.delete(id);
              return updated;
            });
          }, 300);
        }
        return newDialogs;
      });
    };

    setDialogs(prev => {
      const newDialogs = new Map(prev);
      newDialogs.set(id, {
        ...options,
        isOpen: true,
        onClose: closeDialog,
        dialogRef,
      });
      return newDialogs;
    });

    return dialogRef;
  };

  return (
    <MatDialogContext.Provider value={{ open }}>
      {children}
      {ReactDOM.createPortal(
        <div id="dialog-container">
          {Array.from(dialogs.entries()).map(([id, dialog]) => (
            <MatDialog
              key={id}
              isOpen={dialog.isOpen}
              onClose={dialog.onClose}
              data={dialog.data}
              title={dialog.title}
              className= {dialog.className}
              width={dialog.width}
              minWidth={dialog.minWidth}
              height={dialog.height}
              minHeight={dialog.minHeight}
              maxWidth={dialog.maxWidth}
              maxHeight={dialog.maxHeight}
              component={dialog.component}
              children={dialog.children}
              dialogRef={dialog.dialogRef}
              closeWhenBackdropClick={dialog.closeWhenBackdropClick}
            />
          ))}
        </div>,
        document.body
      )}
    </MatDialogContext.Provider>
  );
};

export const useMatDialog = () => {
  const context = useContext(MatDialogContext);
  if (!context) {
    throw new Error('useMatDialog must be used within a MatDialogProvider');
  }
  return context;
};
