import React from 'react';
import { Button } from '@lm-org/rds';
import { LogOut } from 'lucide-react';
import { useDispatch } from 'react-redux';

import { useAuth } from '../../../../feedx/src/services/auth/useAuth'
import { setUnauthenticated } from 'apps/feedx/src/redux/slices/authSlice';

export const LogoutButton: React.FC = () => {
  const { logoutUser } = useAuth();
  const dispatch = useDispatch();

  const handleLogout = async () => {
    try {
      await logoutUser();
      dispatch(setUnauthenticated());
    } catch (error) {
      console.error('Error during logout:', error);
      // Fallback: redirect to login as a last resort
      window.location.href = '/login';
    }
  };

  return (
    <Button onClick={handleLogout} size="icon" iconShape='square' aria-label="Logout">
      <LogOut className="w-5 h-5" />
    </Button>
  );
};

export default LogoutButton;
