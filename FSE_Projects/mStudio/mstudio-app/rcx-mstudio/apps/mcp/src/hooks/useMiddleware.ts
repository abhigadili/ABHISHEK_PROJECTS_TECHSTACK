import { createServiceHook } from '@rcx-mstudio/shared-services';
import { AxiosResponse } from 'axios';
import axiosInstance from '../services/http/axiosInstance';

const middlewareMethods = {
  getFastLink: async (axios: any, params: any) => {
    const url = 'api/fastlink/loyaltyid';
    const response: AxiosResponse<any> = await axios.post(url, params);
    return response.data;
  },
};

export const useMiddleware = createServiceHook(
  { basePath: 'api/', axiosInstance },
  middlewareMethods
);