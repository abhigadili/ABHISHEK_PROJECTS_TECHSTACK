import { createServiceHook } from '@rcx-mstudio/shared-services';
import axiosInstance from '../http/axiosInstance';

const integrationMethods = {
  getIntegrations: async (axios: any, params: any) => {
    const response = await axios.get('/api/integrations', { params });
    return response.data;
  },

  postIntegration: async (axios: any, { params, isEdit, appendQuery }: any) => {
    let url = 'api/integrations';
    const query = JSON.stringify({ validation: true });

    if (isEdit) {
      url = `${url}/${params._id}`;
      if (appendQuery) {
        url = `${url}?query=${query}`;
      }
      const response = await axios.patch(url, params);
      return response.data;
    }

    if (appendQuery) {
      url = `${url}?query=${query}`;
    }
    const response = await axios.post(url, params);
    return response.data;
  },

  deleteIntegration: async (axios: any, params: any) => {
    const response = await axios.delete(`/api/integrations/${params._id}`);
    return response.data;
  },

  publishIntegration: async (axios: any, id: string) => {
    const response = await axios.post(`/api/integrations/startpublish/${id}`, {});
    return response.data;
  },

  getNextRuns: async (axios: any, id: string) => {
    const response = await axios.get(`/api/integrations/${id}/nextRuns`);
    return response.data;
  },

  resumeIntegration: async (axios: any, id: string) => {
    const response = await axios.post(`/api/integrations/resume/${id}`, {});
    return response.data;
  },

  pauseIntegration: async (axios: any, id: string) => {
    const response = await axios.post(`/api/integrations/pause/${id}`, {});
    return response.data;
  },

  cancelIntegration: async (axios: any, { params, query }: any) => {
    const response = await axios.post(
      `/api/integrations/unpublish/${params._id}?query=${query}`,
      {}
    );
    return response.data;
  },

  getIntegrationStatus: async (axios: any, id: string) => {
    const response = await axios.post(`/api/integrations/status/${id}`, {});
    return response.data;
  },

  runOnceIntegration: async (axios: any, id: string) => {
    const response = await axios.post(`/api/integrations/runonce/${id}`, {});
    return response.data;
  },

  getRunHistories: async (axios: any, params: any) => {
    const response = await axios.get('/api/runhistories', { params });
    return response.data;
  },

  getIntegrationsBKP: async (axios: any, params: any) => {
    const response = await axios.get('/api/integrations', { params });
    return response.data;
  },

  uploadFile: async (axios: any, formData: FormData) => {
    const response = await axios.post('/api/integrations/fileupload', formData);
    return response.data;
  },
};

export const useIntegrations = createServiceHook(
  { basePath: 'api/integrations', axiosInstance },
  integrationMethods
);
