import { useState, useCallback } from 'react';

interface DialogOptions {
  schema?: string;
  content?: React.ReactNode;
  confirmButton?: string;
  cancelButton?: string;
  disableCancelButton?: boolean;
  onConfirm?: (data?: any) => void;
  onCancel?: (data?: any) => void;
  type?: 'errorDialog' | 'successDialog' | string;
  message?: string;
  getInput?: boolean;
  header?: string;
  inputType?: 'text' | 'file' | 'switch';
  placeHolder?: string;
  slideToggle?: boolean;
  slideToggleContent?: string;
  textBlock?: string;
  dialogType?: string;
  data?: any;
  listView?: boolean;
  arrayList?: string[];
  formView?: boolean;
}

export const useDialog = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [dialogOptions, setDialogOptions] = useState<DialogOptions>({});

  const open = useCallback((options: DialogOptions) => {
    setDialogOptions(options);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    if (dialogOptions.onCancel) {
      dialogOptions.onCancel();
    }
    setIsOpen(false);
  }, [dialogOptions]);

  const handleConfirm = useCallback(
    (data?: any) => {
      if (dialogOptions.onConfirm) {
        dialogOptions.onConfirm(data);
      }
      setIsOpen(false);
    },
    [dialogOptions]
  );

  // Return all necessary data and handlers - no JSX
  return {
    isOpen,
    dialogOptions,
    open,
    close,
    handleConfirm,
  };
};

export default useDialog;
