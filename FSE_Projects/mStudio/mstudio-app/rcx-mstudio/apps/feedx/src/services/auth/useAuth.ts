import { useAuth as useSharedAuth, PathPermissionMap } from '@rcx-mstudio/shared-auth';
import { getAppConfig } from '../configService';
import axiosInstance from '../http/axiosInstance';
import { setAuthenticated } from '../../redux/slices/authSlice';
import { useDispatch, useSelector } from 'react-redux';
import { setPermissions, setServerInfo } from '../../redux/slices/commonServiceSlice';

export const pathPermissionMap: PathPermissionMap = {
  integrations: {
    list: { FX_Integration: ['read'] },
    create: { FX_Integration: ['create'] },
    edit: { FX_Integration: ['update'] },
    detail: { FX_Integration: ['read'] },
  },
  connections: {
    list: { FX_Connection: ['read'] },
    create: { FX_Connection: ['create'] },
    edit: { FX_Connection: ['update'] },
    detail: { FX_Connection: ['read'] },
  },
  templates: {
    list: { FX_IntegrationTemplate: ['read'] },
    create: { FX_IntegrationTemplate: ['create'] },
    edit: { FX_IntegrationTemplate: ['update'] },
    detail: { FX_IntegrationTemplate: ['read'] },
  },
  partners: {
    list: { FX_Partner: ['read'] },
    create: { FX_Partner: ['create'] },
    edit: { FX_Partner: ['update'] },
    detail: { FX_Partner: ['read'] },
  },
  runhistory: {
    list: { FX_RunHistory: ['read'] },
  },
  users: {
    create: { User: ['create'] },
    edit: { User: ['update'] },
    detail: { User: ['read'] },
  },
};

export const useAuth = () => {
  const dispatch = useDispatch();
  const { config } = getAppConfig();
  const userPermissionsVal = useSelector(
    (state: any) => state.commonService?.permissions
  );
  const serverInfoFromStore = useSelector(
    (state: any) => state.commonService?.serverInfo
  );

  // Use the shared auth hook with feedx-specific configuration
  return useSharedAuth({
    config: {
      REST_URL: config.REST_URL || '',
      LOGOUT_REDIRECT_URI: config.LOGOUT_REDIRECT_URI,
    },
    axiosInstance,
    dispatch,
    setAuthenticatedAction: setAuthenticated,
    setPermissionsAction: setPermissions,
    userPermissionsSelector: userPermissionsVal,
    setServerInfoAction: setServerInfo,
    serverInfoSelector: serverInfoFromStore,
    pathPermissionMap,
  });
};
