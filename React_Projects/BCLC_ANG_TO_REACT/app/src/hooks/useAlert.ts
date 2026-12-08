import { useCallback, useRef } from 'react';
import { useSnackbar, SnackbarKey } from 'notistack';

export const useAlert = () => {
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();
  const snackbarRef = useRef<SnackbarKey | null>(null);

  const closeAlert = useCallback(() => {
    if (snackbarRef.current !== null) {
      closeSnackbar(snackbarRef.current);
    }
  }, [closeSnackbar]);

  const successAlert = useCallback(
    (message: string, action?: string, duration: number = 1500) => {
      closeAlert();
      snackbarRef.current = enqueueSnackbar(message, {
        variant: 'success',
        autoHideDuration: duration,
        action: action ? () => action : undefined,
      });
      return snackbarRef.current;
    },
    [closeAlert, enqueueSnackbar]
  );

  const errorAlert = useCallback(
    (message: string, action?: string, duration?: number) => {
      closeAlert();
      snackbarRef.current = enqueueSnackbar(message, {
        variant: 'error',
        autoHideDuration: duration,
        action: action ? () => action : undefined,
      });
      return snackbarRef.current;
    },
    [closeAlert, enqueueSnackbar]
  );

  const infoAlert = useCallback(
    (message: string, action?: string) => {
      closeAlert();
      snackbarRef.current = enqueueSnackbar(message, {
        variant: 'info',
        action: action ? () => action : undefined,
      });
      return snackbarRef.current;
    },
    [closeAlert, enqueueSnackbar]
  );

  return {
    successAlert,
    errorAlert,
    infoAlert,
    closeAlert,
  };
};