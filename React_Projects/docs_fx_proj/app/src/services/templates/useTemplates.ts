import { useCallback } from 'react';
import axiosInstance from '../http/axiosInstance';

export const useTemplates = () => {
  const getTemplates = useCallback(async (params: any) => {
    const response = await axiosInstance.get('api/integrationtemplates', { params });
    return response.data;
  }, []);

  const deleteTemplates = useCallback(async (params: any) => {
    const response = await axiosInstance.delete(`api/integrationtemplates/${params._id}`);
    return response.data;
  }, []);

  const postIntegrationTemplate = useCallback(async (params: any, isEdit: boolean, appendQuery?: boolean) => {
    let url = 'api/integrationtemplates';
    const query = JSON.stringify({ validation: true });

    if (isEdit) {
      url = `${url}/${params._id}`;
      if (appendQuery) {
        url = `${url}?query=${query}`;
      }
      const response = await axiosInstance.patch(url, params);
      return response.data;
    }

    if (appendQuery) {
      url = `${url}?query=${query}`;
    }
    const response = await axiosInstance.post(url, params);
    return response.data;
  }, []);

  const validateFile = useCallback(async (formData: FormData) => {
    const response = await axiosInstance.post('api/templates/validate', formData);
    return response.data;
  }, []);

  const importTemplates = useCallback(async (formData: FormData) => {
    const response = await axiosInstance.post('api/templates/import', formData);
    return response.data;
  }, []);

  const importStatus = useCallback(async () => {
    const response = await axiosInstance.get('api/templates/importstatus');
    return response.data;
  }, []);

  return {
    getTemplates,
    deleteTemplates,
    postIntegrationTemplate,
    validateFile,
    importTemplates,
    importStatus,
  };
};