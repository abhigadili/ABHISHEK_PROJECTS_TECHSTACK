import { useAuth } from '../../hooks/useAuth';

/**
 * Auth Guard utility
 * Checks if user is logged in and allows or denies access
 */
export const useAuthGuard = () => {
  const { isLoggedIn } = useAuth();

  const canActivate = (): boolean => {
    if (isLoggedIn()) {
      return true;
    } else {
      // Redirect to login
      window.location.href = '/login';
      return false;
    }
  };

  return { canActivate };
};

export default useAuthGuard;

