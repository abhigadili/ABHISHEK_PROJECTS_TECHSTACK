import { useCallback } from 'react';
import axios from 'axios';
import { AuthHelper } from '../utils/authHelper';
import { useAppConfig } from './useAppConfig';

export const useLoginService = () => {
  const { config } = useAppConfig();

  const login = useCallback(async (): Promise<string> => {
    try {
      const response = await axios.post(`${config.REST_URL}/api/v1/login`, {
        username: 'demo/agadili',
        password: 'Abhi1315*',
      });

      if (!response?.data?.token) {
        throw new Error('Login failed');
      }

      AuthHelper.setToken(response.data.token);
      return response.data.token;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }, [config.REST_URL]);

  return { login };
};