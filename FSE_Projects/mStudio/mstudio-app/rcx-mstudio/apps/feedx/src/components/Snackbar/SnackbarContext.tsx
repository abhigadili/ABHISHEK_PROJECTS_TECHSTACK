import React, {
  createContext,
  useState,
  useContext,
  useCallback,
  ReactNode,
  useEffect,
} from 'react';
import { useLocation } from 'react-router-dom';
import { Snackbar } from './Snackbar';

export type SnackbarType = 'success' | 'error' | 'info' | 'warning';

export interface SnackbarOptions {
  type: SnackbarType;
  duration?: number;
}

interface SnackbarMessage {
  id: string;
  message: string;
  type: SnackbarType;
  duration: number;
}

interface SnackbarContextType {
  showSnackbar: (message: string, options: SnackbarOptions) => void;
  successAlert: (message: string, options?: SnackbarOptions) => void;
  errorAlert: (message: string, options?: SnackbarOptions) => void;
  infoAlert: (message: string, options?: SnackbarOptions) => void;
  warningAlert: (message: string, options?: SnackbarOptions) => void;
}

const SnackbarContext = createContext<SnackbarContextType | undefined>(
  undefined
);

export const useSnackbar = (): SnackbarContextType => {
  const context = useContext(SnackbarContext);
  if (!context) {
    throw new Error('useSnackbar must be used within a SnackbarProvider');
  }
  return context;
};

interface SnackbarProviderProps {
  children: ReactNode;
  defaultDuration?: number;
  defaultPosition?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center';
}

export const SnackbarProvider: React.FC<SnackbarProviderProps> = ({
  children,
  defaultDuration = 1500,
  defaultPosition = 'bottom-center',
}) => {
  const [snackbars, setSnackbars] = useState<SnackbarMessage[]>([]);
  const location = useLocation();

  // Clear only error and warning alerts when route changes
  // Success alerts should persist and auto-dismiss after their duration
  useEffect(() => {
    setSnackbars(prev => prev.filter(snackbar => snackbar.type === 'success'));
  }, [location.pathname]);

  const showSnackbar = useCallback(
    (message: string, options: SnackbarOptions) => {
      const id = Math.random().toString(36).substring(2, 9);
      const duration = options?.duration || defaultDuration;

      // Close all existing snackbars before showing a new one
      setSnackbars([{ id, message, type: options?.type, duration }]);

      // Removed auto-dismiss - snackbars will only close when user clicks Dismiss button
    },
    [defaultDuration]
  );

  const removeSnackbar = useCallback((id: string) => {
    setSnackbars(prev => prev.filter(snackbar => snackbar.id !== id));
  }, []);

  const successAlert = (
    message: string,
    options: SnackbarOptions = { type: 'success' }
  ) => {
    showSnackbar(message, options);
  };
  const errorAlert = (
    message: string,
    options: SnackbarOptions = { type: 'error' }
  ) => {
    showSnackbar(message, options);
  };
  const infoAlert = (
    message: string,
    options: SnackbarOptions = { type: 'info' }
  ) => {
    showSnackbar(message, options);
  };
  const warningAlert = (
    message: string,
    options: SnackbarOptions = { type: 'warning' }
  ) => {
    showSnackbar(message, options);
  };

  return (
    <SnackbarContext.Provider
      value={{
        showSnackbar,
        successAlert,
        infoAlert,
        warningAlert,
        errorAlert,
      }}
    >
      {children}
      {snackbars.map(snackbar => (
        <Snackbar
          key={snackbar.id}
          message={snackbar.message}
          type={snackbar.type}
          onClose={() => removeSnackbar(snackbar.id)}
          duration={snackbar.type === 'success' ? snackbar.duration : undefined}
        />
      ))}
    </SnackbarContext.Provider>
  );
};
