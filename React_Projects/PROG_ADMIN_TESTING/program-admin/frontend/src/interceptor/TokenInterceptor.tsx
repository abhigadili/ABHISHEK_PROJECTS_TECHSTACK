import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { URLENUM } from '../enums/url';
import { useAppDispatch } from '../hooks/useAuth';
import { logoutMember } from '../store/slices/authSlice';

interface AxiosError<T = any> extends Error {
  config: any;
  code?: string;
  request?: any;
  response?: {
    status: number;
    data: T;
  };
  isAxiosError: boolean;
}

export type { AxiosError };


const API_URL = `${import.meta.env.VITE_API_URL || 'http://localhost:3002'}/api`;

const http = axios.create({
  baseURL: API_URL,
});

const useAxiosInterceptor = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  useEffect(() => {
    const skipTokenForUrls = [
      URLENUM.LOGIN,
      URLENUM.CAPTCHA,
      URLENUM.RESET_PASSWORD,
      URLENUM.SEND_USER_ID,
    ];

    const isTokenExpired = (token: string) => {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const expirationDate = payload.exp * 1000;
        return Date.now() > expirationDate;
      } catch (error) {
        console.error('Error decoding token:', error);
        return true;
      }
    };

    const handleExpiredToken = () => {
      sessionStorage.removeItem('token');
      dispatch(logoutMember());
      navigate('/init-login', { state: { sessionExpired: true } });
    };

    const shouldSkipToken = (url: any) => {
      return skipTokenForUrls.some((skipUrl) => url.includes(skipUrl));
    };

    const isAxiosError = (error: unknown): error is AxiosError => {
      return (error as AxiosError).isAxiosError !== undefined;
    };

    const handleError = (error: unknown) => {
      if (isAxiosError(error)) {
        if (error.response?.status === 401) {
          dispatch(logoutMember());
          navigate('/login', { state: { unauthorized: true } });
        }
      }
      return Promise.reject(error);
    };

    const requestInterceptor = http.interceptors.request.use((config) => {
      if (!shouldSkipToken(config.url || '')) {
        const accessToken = sessionStorage.getItem('token');
        if (accessToken && !isTokenExpired(accessToken)) {
          config.headers = {
            ...config.headers,
            Authorization: `Bearer ${accessToken}`,
          };
        } else {
          handleExpiredToken();
          throw new Error('Session expired or token missing.');
        }
      }
      return config;
    });

    const responseInterceptor = http.interceptors.response.use(
      (response) => response,
      (error) => handleError(error)
    );

    return () => {
      http.interceptors.request.eject(requestInterceptor);
      http.interceptors.response.eject(responseInterceptor);
    };
  }, [navigate]);

  return null;
};

export default useAxiosInterceptor;
export { http };