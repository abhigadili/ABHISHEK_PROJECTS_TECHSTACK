import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

export interface AuthGuardProps {
  children: React.ReactNode;
  isAuthenticated: boolean;
  loginPath?: string;
  onAuthCheck?: () => void;
}

/**
 * AuthGuard component that protects routes from unauthenticated access
 *
 * @param children - The protected content to render if authenticated
 * @param isAuthenticated - Boolean indicating if user is authenticated
 * @param loginPath - Path to redirect to if not authenticated (default: '/login')
 * @param onAuthCheck - Optional callback to run authentication checks
 */
export const AuthGuard: React.FC<AuthGuardProps> = ({
  children,
  isAuthenticated,
  loginPath = '/login',
  onAuthCheck,
}) => {
  const location = useLocation();

  // Run authentication check on mount if callback provided
  React.useEffect(() => {
    if (onAuthCheck) {
      onAuthCheck();
    }
  }, [onAuthCheck]);

  if (!isAuthenticated) {
    // Redirect to login with return URL in query params
    const returnUrl = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`${loginPath}?returnUrl=${returnUrl}`} replace />;
  }

  // Render children if authenticated
  return children as React.ReactElement;
};

export default AuthGuard;
