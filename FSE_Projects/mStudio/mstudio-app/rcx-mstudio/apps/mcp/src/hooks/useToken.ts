import { useState, useCallback, useRef } from 'react';
import { createServiceHook } from '@rcx-mstudio/shared-services';
import { AxiosResponse } from 'axios';
import axiosInstance from '../services/http/axiosInstance';
import jwt_decode from 'jwt-decode';

const tokenMethods = {
  refreshToken: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.post('refresh-token', params);
    return response.data;
  },
};

const useTokenService = createServiceHook(
  { basePath: '', axiosInstance },
  tokenMethods
);

export const useToken = () => {
  const [refreshingToken, setRefreshingToken] = useState(false);
  const refreshTokenInProgress = useRef(false);
  const refreshTokenSubject = useRef<any>(null);

  const { refreshToken: refreshTokenService } = useTokenService();

  // Check if OKTA is enabled
  const isOktaEnabled = useCallback((): boolean => {
    return sessionStorage.getItem('oktaEnabled') === 'true';
  }, []);

  // Get the access token from sessionStorage
  const getAccessToken = useCallback((): string | null => {
    return sessionStorage.getItem('token');
  }, []);

  // Get the refresh token from sessionStorage
  const getRefreshToken = useCallback((): string | null => {
    return sessionStorage.getItem('refreshToken');
  }, []);

  // Check if the token is expired or about to expire
  const isTokenExpired = useCallback((): boolean => {
    // Only check token expiration if OKTA is enabled
    if (!isOktaEnabled()) {
      return false; // When OKTA is disabled, we don't consider tokens as expired
    }

    const token = getAccessToken();
    if (!token) {
      return true;
    }
    
    const tokenExpirationBuffer = Number(sessionStorage.getItem('tokenExpirationBuffer')) || 120; // Buffer before actual token expiration

    try {
      const decoded: any = jwt_decode(token);
      const tokenExpirationTime = decoded.exp * 1000;
      const currentTime = Date.now();
      if (tokenExpirationTime < currentTime) {
        return true; // Token has already expired
      }
      // Check if the token will expire in the next buffer seconds
      return tokenExpirationTime < (currentTime + tokenExpirationBuffer * 1000);
    } catch (error) {
      return true;
    }
  }, [isOktaEnabled, getAccessToken]);

  // Save tokens to storage
  const saveTokens = useCallback((response: any): void => {
    const tokenTypeForCrud = sessionStorage.getItem('tokenTypeForCrud') || 'access_token';
    // Set the main 'token' based on configuration
    if (tokenTypeForCrud === 'access_token') {
      if (response.access_token) {
        sessionStorage.setItem('token', response.access_token);
      }
    } else {
      if (response.id_token) {
        sessionStorage.setItem('token', response.id_token);
      }
    }
    if (response.access_token) {
      sessionStorage.setItem('accessToken', response.access_token);
    }
    if (response.id_token) {
      sessionStorage.setItem('idtoken', response.id_token);
    }
    if (response.refresh_token) {
      sessionStorage.setItem('refreshToken', response.refresh_token);
    }
  }, []);

  // Clear all tokens from storage
  const clearTokens = useCallback((): void => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('idtoken');
    sessionStorage.removeItem('refreshToken');
    sessionStorage.removeItem('accessToken');

    // Clear additional authentication-related items
    sessionStorage.removeItem('RCX_username');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('org');
    sessionStorage.removeItem('userLimits');

    // Ensure OKTA flag is cleared to prevent auto-refresh attempts
    sessionStorage.removeItem('oktaEnabled');

    // Clear any other potential auth data
    localStorage.removeItem('auth');
    localStorage.removeItem('authState');
  }, []);

  // Refresh the token using the refresh token
  const refreshToken = useCallback(async (): Promise<any> => {
    // Only attempt to refresh token if OKTA is enabled
    if (!isOktaEnabled()) {
      throw new Error('Token refresh not supported when OKTA is disabled');
    }

    if (refreshingToken) {
      throw new Error('Token refresh already in progress');
    }

    if (refreshTokenInProgress.current) {
      // Wait for the ongoing refresh to complete
      return new Promise((resolve, reject) => {
        const checkInterval = setInterval(() => {
          if (!refreshTokenInProgress.current && refreshTokenSubject.current !== null) {
            clearInterval(checkInterval);
            if (refreshTokenSubject.current.error) {
              reject(refreshTokenSubject.current.error);
            } else {
              resolve(refreshTokenSubject.current.result);
            }
          }
        }, 100);
      });
    }

    refreshTokenInProgress.current = true;
    refreshTokenSubject.current = null;

    const refreshTokenValue = getRefreshToken();

    if (!refreshTokenValue) {
      refreshTokenInProgress.current = false;
      refreshTokenSubject.current = null;
      throw new Error('No refresh token available');
    }

    try {
      const response = await refreshTokenService({
        refreshToken: refreshTokenValue
      });

      saveTokens(response);
      refreshTokenInProgress.current = false;
      refreshTokenSubject.current = { result: response };
      return response;
    } catch (error) {
      setRefreshingToken(false);
      refreshTokenInProgress.current = false;
      refreshTokenSubject.current = { error };
      throw error;
    }
  }, [isOktaEnabled, refreshingToken, getRefreshToken, saveTokens, refreshTokenService]);

  return {
    getAccessToken,
    getRefreshToken,
    isTokenExpired,
    saveTokens,
    clearTokens,
    refreshToken,
    isOktaEnabled
  };
};
