import { useAuth } from '../../hooks/useAuth';
import React, { createContext, useState, useContext, ReactNode } from 'react';
import { globalLoaderState } from './loaderState';

// React context for the loader
interface LoaderContextType {
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

const LoaderContext = createContext<LoaderContextType>({
  isLoading: false,
  setIsLoading: () => {},
});

export const useLoaderContext = () => useContext(LoaderContext);

interface LoaderProviderProps {
  children: ReactNode;
}

export const LoaderProvider: React.FC<LoaderProviderProps> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);
  const { logoutUser } = useAuth();

  // Subscribe to global loader state changes
  React.useEffect(() => {
    const unsubscribe = globalLoaderState.subscribe(loading => {
      // Force a React state update when global state changes
      setIsLoading(loading);
    });

    // Initialize with current state
    setIsLoading(globalLoaderState.isLoading);

    return unsubscribe;
  }, []);

  React.useEffect(() => {
    const unsubscribe = globalLoaderState.logoutSubscribe(isLogoutVal => {
      if (isLogoutVal) {
        logoutUser();
      }
    });

    return unsubscribe;
  }, []);

  // Function to update both local and global state
  const updateLoading = (loading: boolean) => {
    setIsLoading(loading);
    globalLoaderState.setLoading(loading);
  };

  return (
    <LoaderContext.Provider value={{ isLoading, setIsLoading: updateLoading }}>
      {children}
    </LoaderContext.Provider>
  );
};