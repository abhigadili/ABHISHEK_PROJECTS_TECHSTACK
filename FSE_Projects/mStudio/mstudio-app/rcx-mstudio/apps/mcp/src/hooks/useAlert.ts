import { useAppDispatch, useAppSelector } from '../store/hooks';
import { useCallback } from 'react';
import { setShowToasterTypeAndMessage } from '../store/slices/memberSlice';

export const useAlert = () => {
  const dispatch = useAppDispatch();

  const successAlert = useCallback((message: string, action?: string, duration?: number) => {
    dispatch(setShowToasterTypeAndMessage({ type: 'success', message: message }));
  }, [dispatch]);

  const errorAlert = useCallback((message: string, action?: string, duration?: number) => {
    dispatch(setShowToasterTypeAndMessage({ type: 'error', message: message }));
  }, [dispatch]);

  const infoAlert = useCallback((message: string, action?: string, duration?: number) => {
    dispatch(setShowToasterTypeAndMessage({ type: 'info', message: message }));
  }, [dispatch]);

  const warnAlert = useCallback((message: string, action?: string, duration?: number) => {
    dispatch(setShowToasterTypeAndMessage({ type: 'warning', message: message }));
  }, [dispatch]);

  const closeAlert = useCallback(() => {
    dispatch(setShowToasterTypeAndMessage({ type: '', message: '' }));
  }, [dispatch]);

  const showAlert = useCallback((messageToDisplay: string, toastType: 'info' | 'success' | 'warning' | 'error' | '') => {
    dispatch(setShowToasterTypeAndMessage({ type: toastType, message: messageToDisplay }));
  }, [dispatch]);

  const openSnackBar = useCallback((
    message: string,
    action: string,
    snackType?: 'info' | 'success' | 'warning' | 'error' | '',
    duration?: number
  ) => {
    snackType = snackType || 'info';
    dispatch(setShowToasterTypeAndMessage({ type: snackType, message: message }));
  }, [dispatch]);

  return {
    successAlert,
    errorAlert,
    infoAlert,
    warnAlert,
    closeAlert,
    showAlert,
    openSnackBar
  };
};