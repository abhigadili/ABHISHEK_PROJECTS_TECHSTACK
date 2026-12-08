import { useCallback } from 'react';
import axiosInstance from '../http/axiosInstance';
// import { API_CONFIG } from '../../config/api.config';
// import { getAppConfig } from '../configService';
import s3Connections from '../../mock/s3connections.json';
import sftpConnections from '../../mock/integrations.json';

export const useConnections = () => {
//   const { config } = getAppConfig();
  const getConnections = useCallback(async (type: string, params: any) => {
    const response = await axiosInstance.get(`api/${type}connections`, { params });
    return response.data;
    // return type === 's3' ? s3Connections : sftpConnections;
  }, []);

  const postConnections = useCallback(async (params: any, isEdit: boolean, data: any) => {
    const connectionType = data.connectionType === 'S3' ? 's3connections' : 'sftpconnections';
    let url = connectionType;

    if (isEdit) {
      url = `api/${url}/${data._id}`;
      const response = await axiosInstance.patch(url, params);
      return response.data;
    }

    const response = await axiosInstance.post(`api/${url}`, params);
    return response.data;
  }, []);

  const deleteConnections = useCallback(async (params: any) => {
    const connectionType = params.connectionType === 'S3' ? 's3connections' : 'sftpconnections';
    const url = `api/${connectionType}/${params._id}`;
    const response = await axiosInstance.delete(url);
    return response.data;
  }, []);

  const connectionsValidate = useCallback(async (params: any) => {
    const response = await axiosInstance.post('api/testconnections', params);
    return response.data;
  }, []);

  return {
    getConnections,
    postConnections,
    deleteConnections,
    connectionsValidate,
  };
};