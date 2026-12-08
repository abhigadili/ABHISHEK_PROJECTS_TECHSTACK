import React, { createContext, useContext, ReactNode, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { isAuthenticated, clearAuthData } from '@rcx-mstudio/shared-auth';

interface AuthContextType {
  isLoggedIn: () => boolean;
  logoutUser: () => void;
  pathPermissionMap: Record<string, any>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const navigate = useNavigate();

  const isLoggedIn = useCallback((): boolean => {
    return isAuthenticated();
  }, []);

  const logoutUser = useCallback((): void => {
    clearAuthData();
    navigate('/login');
  }, [navigate]);

  const value = {
    isLoggedIn,
    logoutUser,
    pathPermissionMap: {}, // Add your permission map here
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
};
