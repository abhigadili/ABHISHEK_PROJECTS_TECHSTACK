import { useAppNavigate } from '@/hooks/useAppNavigate';
import React, { createContext, useContext, ReactNode, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

interface NavigationContextType {
  navigateWithConfirmation: (
    path: string, 
    hasChanges: boolean, 
    confirmationConfig?: ConfirmationConfig,
    navigateOptions?: any
  ) => void;
  checkForUnsavedChanges: () => boolean;
  setNavigationGuard: (hasChanges: boolean) => void;
  clearNavigationGuard: () => void;
  registerNavigationGuard: (componentName: string, hasChanges: () => boolean) => void;
  unregisterNavigationGuard: (componentName: string) => void;
}

interface ConfirmationConfig {
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export const NavigationProvider: React.FC<{ 
  children: ReactNode;
  matDialog: any; // Your dialog service
  ConfirmationDialog: any; // Your confirmation component
}> = ({ children, matDialog, ConfirmationDialog }) => {
  const navigate = useAppNavigate();
  const location = useLocation();
  const hasUnsavedChangesRef = useRef(false);
  const navigationGuardsRef = useRef<Map<string, () => boolean>>(new Map());
  const pendingNavigationRef = useRef<string | null>(null);

  // Set up global navigation guard function for host app
  useEffect(() => {
    (window as any).navigationGuardCheck = (path: string, navigate: (path: string) => void) => {
      navigateWithConfirmation(path, checkForUnsavedChanges(), {}, {});
    };
    
    return () => {
      delete (window as any).navigationGuardCheck;
    };
  }, [matDialog, ConfirmationDialog]);

  const navigateWithConfirmation = (
    path: string, 
    hasChanges: boolean, 
    confirmationConfig: ConfirmationConfig = {},
    navigateOptions?: any
  ) => {
    const {
      title = 'Unsaved Changes',
      message = 'There are unsaved changes. Exit without saving?',
      confirmText = 'Proceed',
      cancelText = 'Cancel',
      onConfirm,
      onCancel
    } = confirmationConfig;

    if (hasChanges) {
      matDialog.open({
        component: ConfirmationDialog,
        data: {
          schema: title,
          content: message,
          confirmButton: confirmText,
          cancelButton: cancelText,
          confirmation: () => {
            onConfirm?.();
            hasUnsavedChangesRef.current = false;
            navigate(path, navigateOptions);
          },
          cancellation: () => {
            onCancel?.();
          }
        },
      });
    } else {
      navigate(path, navigateOptions);
    }
  };

  const setNavigationGuard = (hasChanges: boolean) => {
    hasUnsavedChangesRef.current = hasChanges;
  };

  const clearNavigationGuard = () => {
    hasUnsavedChangesRef.current = false;
  };

  const registerNavigationGuard = (componentName: string, hasChanges: () => boolean) => {
    navigationGuardsRef.current.set(componentName, hasChanges);
  };

  const unregisterNavigationGuard = (componentName: string) => {
    navigationGuardsRef.current.delete(componentName);
  };

  // Check if any component has unsaved changes
  const checkForUnsavedChanges = () => {
    for (const [componentName, hasChanges] of navigationGuardsRef.current) {
      const componentHasChanges = hasChanges();
      if (componentHasChanges) {
        return true;
      }
    }
    
    const globalHasChanges = hasUnsavedChangesRef.current;
    return globalHasChanges;
  };


  // Handle browser navigation (back button, refresh, etc.)
  React.useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (hasUnsavedChangesRef.current) {
        event.preventDefault();
        event.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
        return event.returnValue;
      }
    };

    const handlePopState = (event: PopStateEvent) => {
      if (hasUnsavedChangesRef.current) {
        const confirmNavigation = window.confirm('You have unsaved changes. Are you sure you want to leave?');
        if (!confirmNavigation) {
          window.history.pushState(null, '', window.location.pathname);
          event.preventDefault();
          return;
        }
        hasUnsavedChangesRef.current = false;
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);


  return (
    <NavigationContext.Provider value={{ 
      navigateWithConfirmation, 
      checkForUnsavedChanges,
      setNavigationGuard, 
      clearNavigationGuard,
      registerNavigationGuard,
      unregisterNavigationGuard
    }}>
      {children}
    </NavigationContext.Provider>
  );
};

export const useNavigationGuard = () => {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigationGuard must be used within NavigationProvider');
  }
  return context;
};
