import { createServiceHook } from '@rcx-mstudio/shared-services';
import {AxiosResponse} from 'axios';
import axiosInstance from '../services/http/axiosInstance';

const fileMethods = {
  getFiles: async (axios: any, params: any) => {
    const url = 'api/getfiles';
    const response: AxiosResponse<any> = await axios.get(url, { params });
    return response.data;
  },

  submitFile: async (axios: any, params: any) => {
    const url = 'api/submitfile';
    const response: AxiosResponse<any> = await axios.post(url, params);
    return response.data;
  },

  downloadFile: async (axios: any, {params, fileName}: any) => {
    const url = 'api/downloadfile/' + fileName;
    const response: AxiosResponse<any> = await axios.get(url, { ...params, responseType: 'text' });
    return response.data;
  },
};

export const useFiles = createServiceHook(
  { basePath: 'api/', axiosInstance },
  fileMethods
);