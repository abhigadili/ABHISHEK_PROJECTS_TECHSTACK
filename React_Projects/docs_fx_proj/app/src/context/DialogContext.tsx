import React, { createContext, useContext, useCallback, useState, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useFloating, useClick, useDismiss, useRole, useInteractions, FloatingFocusManager, FloatingOverlay } from '@floating-ui/react';

export interface DialogConfig {
    data?: any;
    disableClose?: boolean;
    width?: string;
    height?: string;
}

interface DialogRef {
    close: (result?: any) => void;
}
type DialogContentFn = (props: { dialogRef: DialogRef; data?: any }) => ReactNode;

interface DialogState {
    content: ReactNode | DialogContentFn;
    config: DialogConfig;
    resolve: (value: any) => void;
}

interface DialogContextType {
    open: <T = any>(content: ReactNode, config?: DialogConfig) => Promise<T>;
}

const DialogContext = createContext<DialogContextType | undefined>(undefined);

export const DialogProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [dialog, setDialog] = useState<DialogState | null>(null);

    const { refs, context } = useFloating({
        open: !!dialog,
        onOpenChange: (open: any) => {
            if (!open) {
                dialog?.resolve(undefined);
                setDialog(null);
            }
        },
    });

    const click = useClick(context);
    const dismiss = useDismiss(context, {
        outsidePressEvent: 'mousedown',
        enabled: !dialog?.config.disableClose,
    });
    const role = useRole(context);

    const { getFloatingProps } = useInteractions([click, dismiss, role]);

    const open = useCallback(<T = any>(content: ReactNode, config: DialogConfig = {}) => {
        return new Promise<T>((resolve) => {
            setDialog({ content, config, resolve });
        });
    }, []);

    const close = useCallback((result?: any) => {
        dialog?.resolve(result);
        setDialog(null);
    }, [dialog]);

    const dialogRef: DialogRef = { close };

    return (
        <DialogContext.Provider value={{ open }}>
            {children}
            {dialog && createPortal(
                <FloatingOverlay
                    className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
                    lockScroll
                >
                    <FloatingFocusManager context={context}>
                        <div
                            ref={refs.setFloating}
                            {...getFloatingProps()}
                            className={`bg-white rounded-lg shadow-xl overflow-auto ${dialog.config.width ? `w-[${dialog.config.width}]` : 'w-[500px]'
                                } ${dialog.config.height ? `h-[${dialog.config.height}]` : 'max-h-[90vh]'
                                }`}
                        >
                            {typeof dialog.content === 'function'
                                ? dialog.content({ dialogRef, data: dialog.config.data })
                                : dialog.content}
                        </div>
                    </FloatingFocusManager>
                </FloatingOverlay>,
                document.body
            )}
        </DialogContext.Provider>
    );
};

export const useDialog = () => {
    const context = useContext(DialogContext);
    if (!context) {
        throw new Error('useDialog must be used within a DialogProvider');
    }
    return context;
};