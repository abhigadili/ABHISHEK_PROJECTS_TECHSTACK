import React from 'react';
import { useDialog } from './useDialog';
import ConfirmationDialog from './ConfirmationDialog/ConfirmationDialog';

export const DialogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isOpen, dialogOptions, close, handleConfirm } = useDialog();
  
  return (
    <>
      {children}
      <ConfirmationDialog
        isOpen={isOpen}
        onClose={close}
        onConfirm={handleConfirm}
        schema={dialogOptions.schema}
        content={dialogOptions.content}
        confirmButton={dialogOptions.confirmButton}
        cancelButton={dialogOptions.cancelButton}
        disableCancelButton={dialogOptions.disableCancelButton}
        type={dialogOptions.type}
        message={dialogOptions.message}
        getInput={dialogOptions.getInput}
        header={dialogOptions.header}
        inputType={dialogOptions.inputType}
        placeHolder={dialogOptions.placeHolder}
        slideToggle={dialogOptions.slideToggle}
        slideToggleContent={dialogOptions.slideToggleContent}
        textBlock={dialogOptions.textBlock}
        dialogType={dialogOptions.dialogType}
        data={dialogOptions.data}
        listView={dialogOptions.listView}
        arrayList={dialogOptions.arrayList}
        formView={dialogOptions.formView}
      />
    </>
  );
};