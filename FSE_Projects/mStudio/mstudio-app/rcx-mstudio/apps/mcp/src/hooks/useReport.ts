import { createServiceHook } from '@rcx-mstudio/shared-services';
import { AxiosResponse } from 'axios';
import axiosInstance from '../services/http/axiosInstance';

const reportMethods = {
  fetchTokenInfo: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('power-bi/embed-data', { params });
    return response.data;
  },

  fetchReportItems: async (axios: any) => {
    const response: AxiosResponse<any> = await axios.get('power-bi/report-details');
    return response.data;
  },
};

export const useReport = createServiceHook(
  { basePath: 'power-bi/', axiosInstance },
  reportMethods
);