import { createServiceHook } from '@rcx-mstudio/shared-services';
import axiosInstance from '../http/axiosInstance';

const programMethods = {
  getEnums: async (axios: any, params: any) => {
    const query = params?.query && JSON.parse(params.query);
    if (query) {
      query.status = 'Active';
      params.query = JSON.stringify(query);
    }
    const response = await axios.get('/api/enums', { params });
    return response.data;
  },

  getProgramDetails: async (axios: any) => {
    const response = await axios.get('/api/programs');
    return response.data;
  },
};

export const usePrograms = createServiceHook(
  { basePath: 'api/programs', axiosInstance },
  programMethods
);
