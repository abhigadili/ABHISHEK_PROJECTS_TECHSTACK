import { createServiceHook } from '@rcx-mstudio/shared-services';
import axiosInstance from '../http/axiosInstance';

const connectionMethods = {
  getConnections: async (axios: any, { type, params }: any) => {
    const response = await axios.get(`api/${type}connections`, { params });
    return response.data;
  },

  postConnections: async (axios: any, { params, isEdit, data }: any) => {
    const connectionType =
      data.connectionType === 'S3' ? 's3connections' : 'sftpconnections';
    let url = connectionType;

    if (isEdit) {
      url = `api/${url}/${data._id}`;
      const response = await axios.patch(url, params);
      return response.data;
    }

    const response = await axios.post(`api/${url}`, params);
    return response.data;
  },

  deleteConnections: async (axios: any, params: any) => {
    const connectionType =
      params.connectionType === 'S3' ? 's3connections' : 'sftpconnections';
    const url = `api/${connectionType}/${params._id}`;
    const response = await axios.delete(url);
    return response.data;
  },

  connectionsValidate: async (axios: any, params: any) => {
    const response = await axios.post('api/testconnections', params);
    return response.data;
  },
};

export const useConnections = createServiceHook(
  { basePath: 'api/connections', axiosInstance },
  connectionMethods
);
