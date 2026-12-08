import { createServiceHook } from '@rcx-mstudio/shared-services';
import { AxiosResponse } from 'axios';
import axiosInstance from '../services/http/axiosInstance';

const programMethods = {
  populateProgramPurses: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/pursepolicies', { params });
    return response.data;
  },

  populateRewardPolicies: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/rewardpolicies', { params });
    return response.data;
  },

  populateSegments: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/segments', { params });
    return response.data;
  },

  populateProgramAggregates: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/aggregatepolicies', { params });
    return response.data;
  },

  populatePrograms: async (axios: any) => {
    const response: AxiosResponse<any> = await axios.get('api/programs');
    return response.data;
  },

  populateRules: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/rules', { params });
    return response.data;
  },
};

export const useProgram = createServiceHook(
  { basePath: 'api/', axiosInstance },
  programMethods
);