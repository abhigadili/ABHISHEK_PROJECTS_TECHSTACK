import { createServiceHook } from '@rcx-mstudio/shared-services';
import axiosInstance from '../http/axiosInstance';

const templateMethods = {
  getTemplates: async (axios: any, params: any) => {
    const response = await axios.get('api/integrationtemplates', { params });
    return response.data;
  },

  deleteTemplates: async (axios: any, params: any) => {
    const response = await axios.delete(`api/integrationtemplates/${params._id}`);
    return response.data;
  },

  postIntegrationTemplate: async (axios: any, { params, isEdit, appendQuery }: any) => {
    let url = 'api/integrationtemplates';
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

  validateFile: async (axios: any, formData: FormData) => {
    const response = await axios.post('api/templates/validate', formData);
    return response.data;
  },

  importTemplates: async (axios: any, formData: FormData) => {
    const response = await axios.post('api/templates/import', formData);
    return response.data;
  },

  importStatus: async (axios: any) => {
    const response = await axios.get('api/templates/importstatus');
    return response.data;
  },
};

export const useTemplates = createServiceHook(
  { basePath: 'api/integrationtemplates', axiosInstance },
  templateMethods
);
