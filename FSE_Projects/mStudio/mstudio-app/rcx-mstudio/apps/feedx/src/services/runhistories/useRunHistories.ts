import { createServiceHook } from '@rcx-mstudio/shared-services';
import axiosInstance from '../http/axiosInstance';

const runHistoryMethods = {
  getRunHistories: async (axios: any, params: any) => {
    const response = await axios.get('/api/runhistories', { params });
    return response.data;
  },

  downloadFile: async (axios: any, body: any) => {
    const response = await axios.post('/api/downloadfile', body);
    return response.data;
  },

  getLogFile: async (axios: any, params: any) => {
    const url = `api/integrations/${params.integrationId}/${params.runId}/log`;
    const response = await axios.get(url);
    return response.data;
  },
};

export const useRunHistories = createServiceHook(
  { basePath: 'api/runhistories', axiosInstance },
  runHistoryMethods
);
