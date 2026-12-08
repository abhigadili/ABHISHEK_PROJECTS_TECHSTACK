import React, { createContext, useContext, useState, useCallback } from 'react';

interface AppContextType {
  refresh: boolean;
  setRefresh: (value: boolean) => void;
  isLoading: boolean;
  startLoading: () => void;
  completeLoading: () => void;
  error: string | null;
  showError: (message: string) => void;
  clearError: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [refresh, setRefresh] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startLoading = useCallback(() => setIsLoading(true), []);
  const completeLoading = useCallback(() => setIsLoading(false), []);

  const showError = useCallback((message: string) => {
    setError(message);
    // Automatically clear the error after 5 seconds
    setTimeout(() => setError(null), 5000);
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = {
    refresh,
    setRefresh,
    isLoading,
    startLoading,
    completeLoading,
    error,
    showError,
    clearError,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
