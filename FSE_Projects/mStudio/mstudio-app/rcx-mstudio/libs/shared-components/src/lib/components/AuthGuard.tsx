import React from 'react';
import { AuthGuard as SharedAuthGuard } from '@rcx-mstudio/shared-auth';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { validateAuth } from '../store/authSlice';

interface AuthGuardProps {
  children: React.ReactNode;
}

/**
 * AuthGuard wrapper that uses the shared-auth library
 * but integrates with shared-components Redux store
 */
export const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(state => state.auth?.isAuthenticated);

  // Validate authentication on mount
  const handleAuthCheck = React.useCallback(() => {
    dispatch(validateAuth());
  }, [dispatch]);

  return (
    <SharedAuthGuard
      isAuthenticated={isAuthenticated}
      onAuthCheck={handleAuthCheck}
    >
      {children}
    </SharedAuthGuard>
  );
};

export default AuthGuard;
