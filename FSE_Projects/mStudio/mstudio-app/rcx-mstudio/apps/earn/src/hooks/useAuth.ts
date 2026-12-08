import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  isAuthenticated,
  clearAuthData,
  getToken,
  removeToken,
} from '@rcx-mstudio/shared-auth';

export const useAuth = () => {
  const navigate = useNavigate();

  const isLoggedIn = useCallback((): boolean => {
    // Skip token check for reset password page
    if (window.location.pathname === '/reset-password') {
      return false;
    }

    return isAuthenticated();
  }, []);

  const logoutUser = useCallback((): void => {
    clearAuthData();
    navigate('/login');
  }, [navigate]);

  const resetPassword = useCallback((): void => {
    removeToken();
    navigate('/resetPassword');
  }, [navigate]);

  const fetchUserPermissions = useCallback(async () => {
    try {
      // Add your permission fetching logic here
      // For now, return empty permissions
      return {};
    } catch (err: any) {
      if (err?.response?.data?.errorCode === 1104) {
        logoutUser();
      }
      throw err;
    }
  }, [logoutUser]);

  const getUser = useCallback(async (field?: string) => {
    // Add your user fetching logic here
    // For now, return empty user object
    const user = {};
    return field ? user[field] : user;
  }, []);

  const getAuthToken = useCallback(() => {
    return getToken();
  }, []);

  return {
    isLoggedIn,
    logoutUser,
    resetPassword,
    fetchUserPermissions,
    getUser,
    getToken: getAuthToken,
  };
};
