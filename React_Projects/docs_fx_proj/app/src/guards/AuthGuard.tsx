import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/services/auth/useAuth';

interface AuthGuardProps {
  children: React.ReactNode;
}

const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const { isLoggedIn } = useAuth();
  const location = useLocation();

  if (!isLoggedIn()) {
    // Redirect to login page with return url
    //return <Navigate to="/login" state={{ from: location.pathname }} replace />;
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};

export default AuthGuard;
