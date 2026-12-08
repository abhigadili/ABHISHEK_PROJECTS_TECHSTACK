import { useCallback } from 'react';
import { useAuth } from './useAuth';
import { useAlert } from './useAlert';
import { createServiceHook } from '@rcx-mstudio/shared-services';
import { AxiosResponse } from 'axios';
import axiosInstance from '../services/http/axiosInstance';

const limitMethods = {
  checkLimits: async (axios: any, params: any) => {
    const url = 'limits/checkLimits';
    const response: AxiosResponse<any> = await axios.post(url, params);
    return response.data;
  },
};

const useLimitsService = createServiceHook(
  { basePath: '', axiosInstance },
  limitMethods
);
export const useLimits = () => {
  const { loadUserLimits } = useAuth();
  const { errorAlert } = useAlert();
  const { checkLimits: checkLimitsService } = useLimitsService();

  // Check limits
  const checkLimits = useCallback(async (params: any): Promise<any> => {
    return await checkLimitsService(params);
  }, [checkLimitsService]);

  // Load limits
  const loadLimits = useCallback(async (): Promise<void> => {
    let limits: Record<string, any> = {};
    sessionStorage.setItem('userlimits', JSON.stringify(limits));

    const params = {
      fromMCP: true
    };

    try {
      const userLimits = await loadUserLimits(params);
      if (userLimits.length) {
        userLimits.forEach((limit: any) => {
          const limitSpec = limit.limitSpec;
          const limitTarget = limitSpec.targetSet || limitSpec.target;
          limits[`${limitSpec.scope}-${limitSpec.type}-${limitTarget}-${limitSpec.limitType}`] = limit.limitSpec.value;
        });
      }
      sessionStorage.setItem('userLimits', JSON.stringify(limits));
    } catch (e: any) {
      sessionStorage.setItem('userLimits', JSON.stringify(limits));
      const errorMessage = e.errorMessage || 'Failed to load user limits';
      errorAlert(errorMessage);
    }
  }, [loadUserLimits, errorAlert]);

  // Check if limit is available
  const isLimitAvailable = useCallback(async (options: any): Promise<boolean> => {
    try {
      const result = await checkLimits(options);
      if (!result) {
        errorAlert('User has reached his limit');
      }
      return result;
    } catch (error) {
      console.error('Error checking limits:', error);
      return false;
    }
  }, [checkLimits, errorAlert]);

  return {
    checkLimits,
    loadLimits,
    isLimitAvailable
  };
};
