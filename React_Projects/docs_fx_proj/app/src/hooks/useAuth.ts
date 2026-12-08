import { useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import axiosInstance from '@/services/http/axiosInstance';
import { useDispatch } from 'react-redux';
import { setPermissions } from '@/redux/slices/commonServiceSlice';

export const useAuth = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const isLoggedIn = useCallback((): boolean => {
    // Skip token check for reset password page
    if (window.location.pathname === '/reset-password') {
      return false;
    }
    
    // Add your token validation logic here
    const token = sessionStorage.getItem('token');
    return !!token;
  }, []);

  const logoutUser = useCallback((): void => {
    sessionStorage.removeItem('token');
    navigate('/login');
  }, [navigate]);

  const resetPassword = useCallback((): void => {
    localStorage.removeItem('token');
    navigate('/resetPassword');
  }, [navigate]);

  // const resetPassword = useCallback(async (params: any): Promise<any> => {
  //   try {
  //     const response = await axios.post(`${API_CONFIG.REST_URL}/reset-password?client=fxui`, params);
  //     return response.data;
  //   } catch (error: any) {
  //     throw new Error(error.response?.data?.message || 'Failed to reset password');
  //   }
  // }, []);

  // const sendUserId = useCallback(async (params: any): Promise<any> => {
  //   try {
  //     const response = await axios.post(`${API_CONFIG.REST_URL}/send-userid?locale=en`, params);
  //     return response.data;
  //   } catch (error: any) {
  //     throw new Error(error.response?.data?.message || 'Failed to send user ID');
  //   }
  // }, []);

  const fetchUserPermissions = useCallback(async () => {
    try {
      const response: any = await axiosInstance.get(`api/acl/permissions`);
      const permissions = response.data?.permissions || {};
      dispatch(setPermissions({permissions: permissions}));
      return permissions;
    } catch (err: any) {
      if (err?.response?.data?.errorCode === 1104) {
        logoutUser();
      }
      throw err;
    }
  }, []);

  return {
    isLoggedIn,
    logoutUser,
    resetPassword,
    fetchUserPermissions
  };
};