import React, { createContext, useContext, useState, useCallback } from 'react';

interface LoadingContextType {
  isLoading: boolean;
  progress: number;
  message: string;
  showProgress: boolean;
  startLoading: (message?: string, showProgress?: boolean) => void;
  updateProgress: (progress: number) => void;
  updateMessage: (message: string) => void;
  stopLoading: () => void;
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

export const useLoading = () => {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error('useLoading must be used within a LoadingProvider');
  }
  return context;
};

interface LoadingProviderProps {
  children: React.ReactNode;
}

export const LoadingProvider: React.FC<LoadingProviderProps> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('Loading ReactorCX Design System...');
  const [showProgress, setShowProgress] = useState(true);

  const startLoading = useCallback((newMessage?: string, newShowProgress?: boolean) => {
    setIsLoading(true);
    setProgress(0);
    if (newMessage) setMessage(newMessage);
    if (newShowProgress !== undefined) setShowProgress(newShowProgress);
  }, []);

  const updateProgress = useCallback((newProgress: number) => {
    setProgress(Math.min(100, Math.max(0, newProgress)));
  }, []);

  const updateMessage = useCallback((newMessage: string) => {
    setMessage(newMessage);
  }, []);

  const stopLoading = useCallback(() => {
    setIsLoading(false);
    setProgress(0);
  }, []);

  const value: LoadingContextType = {
    isLoading,
    progress,
    message,
    showProgress,
    startLoading,
    updateProgress,
    updateMessage,
    stopLoading,
  };

  return (
    <LoadingContext.Provider value={value}>
      {children}
    </LoadingContext.Provider>
  );
}; 