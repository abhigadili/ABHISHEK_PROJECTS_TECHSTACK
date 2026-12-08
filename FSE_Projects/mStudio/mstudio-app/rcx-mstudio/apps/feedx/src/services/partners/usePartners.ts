import { createServiceHook } from '@rcx-mstudio/shared-services';
import axiosInstance from '../http/axiosInstance';

const partnerMethods = {
  getPartners: async (axios: any, params: any) => {
    const response = await axios.get('api/partners', { params });
    return response.data;
  },

  updatePartner: async (axios: any, { params, isEdit }: any) => {
    let url = 'api/partners';
    if (isEdit) {
      url = `${url}/${params._id}`;
      const response = await axios.put(url, params);
      return response.data;
    }
    const response = await axios.post(url, params);
    return response.data;
  },

  deletePartner: async (axios: any, params: any) => {
    const response = await axios.delete(`api/partners/${params._id}`);
    return response.data;
  },

  deleteUser: async (axios: any, params: any) => {
    const response = await axios.delete(`api/users/${params._id}`);
    return response.data;
  },

  createUpdateUser: async (axios: any, { query, isEdit }: any) => {
    let url = 'api/users';
    const { body, populateQuery } = query;

    if (isEdit) {
      url = `${url}/${body._id}`;
      const response = await axios.put(url, body);
      return response.data;
    }

    const response = await axios.post(url, body, {
      params: populateQuery,
    });
    return response.data;
  },

  getUsers: async (axios: any, params: any) => {
    const response = await axios.get('api/users', { params });
    return response.data;
  },

  getRoles: async (axios: any) => {
    const response = await axios.get('api/acl/roles');
    return response.data;
  },

  getPermissions: async (axios: any, params: any) => {
    const response = await axios.get(`api/acl/roles/${params.role}`);
    return response.data;
  },

  addRole: async (axios: any, { user, body }: any) => {
    const response = await axios.post(`api/acl/assign/${user}`, body);
    return response.data;
  },

  getUserRole: async (axios: any, params: any) => {
    const response = await axios.get(`api/acl/users/${params.user}/roles`);
    return response.data;
  },

  revokeRole: async (axios: any, { user, role }: any) => {
    const response = await axios.delete(`api/acl/revoke/${user}/${role}`);
    return response.data;
  },
};

export const usePartners = createServiceHook(
  { basePath: 'api/partners', axiosInstance },
  partnerMethods
);
