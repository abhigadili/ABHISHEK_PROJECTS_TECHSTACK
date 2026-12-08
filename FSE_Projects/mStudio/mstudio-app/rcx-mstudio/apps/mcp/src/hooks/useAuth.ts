import { useCallback, useRef } from 'react';
import { createServiceHook } from '@rcx-mstudio/shared-services';
import { AxiosResponse } from 'axios';
import axiosInstance from '../services/http/axiosInstance';
import { useToken } from './useToken';
import { LoginModel, User, ServerInfo } from '../types/models';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import {
  setUser as setUserAction,
  setAppoloExists as setAppoloExistsAction,
  setOktaEnabled as setOktaEnabledAction,
  setOrgName as setOrgNameAction,
  setServerInfo as setServerInfoAction,
} from '../store/slices/authSlice';

const authMethods = {
  loginUser: async (axios: any, userData: any) => {
    const response: AxiosResponse<LoginModel> = await axios.post('login', userData);
    return response.data;
  },
  getUsers: async (axios: any, params: any) => {
    const response: AxiosResponse<User[]> = await axios.get('api/users', { params });
    return response.data;
  },
  changePassword: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.post('api/myaccount/change-password', params);
    return response.data;
  },
  logout: async (axios: any) => {
    const response: AxiosResponse<any> = await axios.get('api/logout');
    return response.data;
  },
  loadUserLimits: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/limits', { params });
    return response.data;
  },
  resetPassword: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.post('reset-password?client=mcp', params);
    return response.data;
  },
  sendUserId: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.post('send-userid?locale=en', params);
    return response.data;
  },
  fetchUserPermissions: async (axios: any) => {
    const response: AxiosResponse<any> = await axios.get('api/acl/permissions');
    return response.data;
  },
  fetchGraphApiUrl: async (axios: any) => {
    const response: AxiosResponse<any> = await axios.get('streaks-api');
    return response.data;
  },
  fetchMode: async (axios: any) => {
    const response: AxiosResponse<any> = await axios.get('get-mode');
    return response.data;
  },
  fetchMemberAlert: async (axios: any) => {
    const response: AxiosResponse<any> = await axios.get('get-member-alert');
    return response.data;
  },
  fetchUserByIds: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.get('api/users', { params });
    return response.data;
  },
  fetchServerInfo: async (axios: any) => {
    const response: AxiosResponse<ServerInfo> = await axios.get('serverinfo');
    return response.data;
  },
  updateUser: async (axios: any, params: any) => {
    const response: AxiosResponse<any> = await axios.patch('api/myaccount', params);
    return response.data;
  },
};

const useAuthService = createServiceHook(
  { basePath: '', axiosInstance },
  authMethods
);

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.authMcp?.user);
  const appoloExists = useAppSelector((state) => state.authMcp?.appoloExists);
  const oktaEnabled = useAppSelector((state) => state.authMcp?.oktaEnabled);
  const orgName = useAppSelector((state) => state.authMcp?.orgName);
  const serverInfo = useAppSelector((state) => state.authMcp?.serverInfo);
  const userPermissions = useAppSelector((state) => state.memberAccount?.userPermissions);

  const { getAccessToken, isTokenExpired, clearTokens } = useToken();
  const fetchingUserRef = useRef<boolean>(false);
  const {
    loginUser: loginUserService,
    getUsers: getUsersService,
    changePassword: changePasswordService,
    logout: logoutService,
    loadUserLimits: loadUserLimitsService,
    resetPassword: resetPasswordService,
    sendUserId: sendUserIdService,
    fetchUserPermissions: fetchUserPermissionsService,
    fetchGraphApiUrl: fetchGraphApiUrlService,
    fetchMode: fetchModeService,
    fetchMemberAlert: fetchMemberAlertService,
    fetchUserByIds: fetchUserByIdsService,
    fetchServerInfo: fetchServerInfoService,
    updateUser: updateUserService,
  } = useAuthService();

  // Login user
  const loginUser = useCallback(async (userData: LoginModel): Promise<LoginModel> => {
    return await loginUserService(userData);
  }, [loginUserService]);

  // Set user data
  const setUserData = useCallback(async (): Promise<any> => {
    const userTokens = (sessionStorage.getItem('user') || '').split('/');
    const userName = sessionStorage.getItem('oktaEnabled') === 'true'
      ? sessionStorage.getItem('RCX_username')
      : userTokens.pop();

    if (!userName) {
      dispatch(setUserAction({} as User));
      return;
    }

    const params = {
      query: JSON.stringify({ login: userName }),
      populate: 'division'
    };

    try {
      const userData = await getUsersService(params);
      const userInfo = userData ? userData[0] : {} as User;
      dispatch(setUserAction(userInfo));

      sessionStorage.setItem('RCX_divisionCheckEnabled', String(userInfo.divisionCheckEnabled || false));
      sessionStorage.setItem('RCX_divisionPermissions', userInfo.division && JSON.stringify(userInfo.division.permissions) || '');
    } catch (error) {
      console.error('Error setting user data:', error);
      dispatch(setUserAction({} as User));
    }
  }, [dispatch, getUsersService]);

  // Set user data (alias for setUserData to match Angular setUser method)
  const setUser = useCallback(async (): Promise<any> => {
    return await setUserData();
  }, [setUserData]);

  // Change password
  const changePassword = useCallback(async (params: any): Promise<any> => {
    return await changePasswordService(params);
  }, [changePasswordService]);

  // Fetch user from API if not loaded (background fetch)
  const fetchUserIfNeeded = useCallback(async (isReloadUserDtls: boolean = false): Promise<User | undefined> => {
    // Check if user is already loaded and has data
    const isUserLoaded = !isReloadUserDtls && user && typeof user === 'object' && Object.keys(user).length > 0 && user._id;
    
    // If user is not loaded, fetch from API
    if (!isUserLoaded && !fetchingUserRef.current) {
      fetchingUserRef.current = true;
      try {
        const userTokens = (sessionStorage.getItem('user') || '').split('/');
        const userName = sessionStorage.getItem('oktaEnabled') === 'true'
          ? sessionStorage.getItem('RCX_username')
          : userTokens.pop();

        if (userName) {
          const params = {
            query: JSON.stringify({ login: userName }),
            populate: 'division'
          };

          const userData = await getUsersService(params);
          const userInfo = userData ? userData[0] : {} as User;
          
          if (userInfo && userInfo._id) {
            dispatch(setUserAction(userInfo));
            sessionStorage.setItem('RCX_divisionCheckEnabled', String(userInfo.divisionCheckEnabled || false));
            sessionStorage.setItem('RCX_divisionPermissions', userInfo.division && JSON.stringify(userInfo.division.permissions) || '');
            return userInfo;
          }
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        fetchingUserRef.current = false;
      }
    }
    return undefined;
  }, [user, dispatch, getUsersService]);

  // Get user field or entire user (synchronous - reads from Redux state)
  // Automatically triggers background fetch if user is not loaded
  const getUser = useCallback((field?: string, isFetchUserReq: boolean = true): any => {
    // Trigger background fetch if user is not loaded
    const isUserLoaded = user && typeof user === 'object' && Object.keys(user).length > 0 && user._id;
    if (!isUserLoaded && !fetchingUserRef.current && isFetchUserReq) {
      // Fetch in background (don't await)
      fetchUserIfNeeded();
    }

    // Return from state (synchronous)
    if (field) {
      // Check if user exists and has properties
      if (!user || (typeof user === 'object' && Object.keys(user).length === 0)) {
        return undefined;
      }
      return (user as any)[field];
    }
    // Return user object (even if empty, to maintain backward compatibility)
    return user;
  }, [user, fetchUserIfNeeded]);

  // Check if user is logged in
  const isLoggedIn = useCallback((): boolean => {
    const loggedIn = !!getAccessToken() && !isTokenExpired();
    const orgNameValue = sessionStorage.getItem('org');
    const oktaEnabledValue = sessionStorage.getItem('oktaEnabled');

    if (loggedIn) {
      if (oktaEnabled !== oktaEnabledValue) {
        dispatch(setOktaEnabledAction(oktaEnabledValue || 'false'));
      }
      if (orgName !== orgNameValue) {
        dispatch(setOrgNameAction(orgNameValue || ''));
      }
    }
    return loggedIn;
  }, [getAccessToken, isTokenExpired, oktaEnabled, orgName, dispatch]);

  // Logout user
  const logoutUser = useCallback(async (forceRedirect = false): Promise<void> => {
    if (!isLoggedIn()) {
      return;
    }

    dispatch(setUserAction({} as User));

    // Store OKTA status before clearing
    const wasOktaEnabled = sessionStorage.getItem('oktaEnabled') === 'true';

    // Clear session storage
    if (wasOktaEnabled) {
      sessionStorage.removeItem('RCX_username');
      sessionStorage.removeItem('org');
      sessionStorage.removeItem('userLimits');
      // Clear OKTA flag to prevent auto-refresh attempts
      sessionStorage.removeItem('oktaEnabled');
    } else {
      sessionStorage.removeItem('user');
      sessionStorage.removeItem('org');
    }

    // Update OKTA status in the service
    dispatch(setOktaEnabledAction('false'));

    if (!forceRedirect) {
      try {
        const response = await logoutService();
        // Clear all tokens using token service
        clearTokens();
        goToLogin(response);
      } catch (err) {
        // Clear all tokens using token service
        clearTokens();
        goToLogin({});
      }
    } else {
      clearTokens();
      goToLogin({});
    }
  }, [isLoggedIn, clearTokens, logoutService]);

  // Load user limits
  const loadUserLimits = useCallback(async (params: any): Promise<any> => {
    return await loadUserLimitsService(params);
  }, [loadUserLimitsService]);

  // Navigate to login
  const goToLogin = useCallback((response: any): void => {
    if (response && response.postLogoutRedirect) {
      // Navigate to logout page
      window.location.href = '/logout';
    } else {
      // Check if OKTA is enabled in sessionStorage
      const oktaEnabledValue = sessionStorage.getItem('oktaEnabled') === 'true';
      if (oktaEnabledValue) {
        window.location.replace("/int-login");
      } else {
        window.location.href = '/login';
      }
    }
  }, []);

  // Get token
  const getToken = useCallback((): string | null => {
    return getAccessToken();
  }, [getAccessToken]);

  // Reset password
  const resetPassword = useCallback(async (params: any): Promise<any> => {
    return await resetPasswordService(params);
  }, [resetPasswordService]);

  // Send user ID
  const sendUserId = useCallback(async (params: any): Promise<any> => {
    return await sendUserIdService(params);
  }, [sendUserIdService]);

  // Fetch user permissions
  const fetchUserPermissions = useCallback(async (): Promise<any> => {
    if(userPermissions && Object.keys(userPermissions).length > 0){
      return  Promise.resolve({permissions: userPermissions})
    }
    return await fetchUserPermissionsService();
  }, [userPermissions, fetchUserPermissionsService]);

  // Fetch Graph API URL
  const fetchGraphApiUrl = useCallback(async (): Promise<void> => {
    try {
      const response: any = await fetchGraphApiUrlService();
      // setGraphQlApi is handled in sessionStorage, no state update needed
      if (response && response.api) {
        sessionStorage.setItem('graphQlApi', response.api);
      }
    } catch (err) {
      console.log('Error while fetching graph api url');
    }
  }, [fetchGraphApiUrlService]);

  // Fetch mode
  const fetchMode = useCallback(async (): Promise<void> => {
    try {
      const response: any = await fetchModeService();
      sessionStorage.setItem('MODE', response.mode);
    } catch (err) {
      console.log('Error while fetching Mode');
    }
  }, [fetchModeService]);

  // Fetch member alert
  const fetchMemberAlert = useCallback(async (): Promise<any> => {
    const response: any = await fetchMemberAlertService();
    return response.memberAlert;
  }, [fetchMemberAlertService]);

  // Check if Apollo exists
  const isAppoloExists = useCallback((): boolean => {
    return appoloExists;
  }, [appoloExists]);

  // Set Apollo exists
  const setAppoloExists = useCallback((): void => {
    dispatch(setAppoloExistsAction(true));
  }, [dispatch]);

  // Set GraphQL API
  const setGraphQlApi = useCallback((api: string): void => {
    sessionStorage.setItem('graphQlApi', api);
  }, []);

  // Fetch user by IDs
  const fetchUserByIds = useCallback(async (params: any): Promise<any> => {
    return await fetchUserByIdsService(params);
  }, [fetchUserByIdsService]);

  // Fetch server info
  const fetchServerInfo = useCallback(async (): Promise<ServerInfo> => {
    try {
      const data = await fetchServerInfoService();
      dispatch(setServerInfoAction(data));
      return data;
    } catch (error) {
      console.error('Error fetching server info:', error);
      return {} as ServerInfo;
    }
  }, [dispatch, fetchServerInfoService]);

  // Get server info
  const getServerInfo = useCallback((): ServerInfo => {
    return serverInfo;
  }, [serverInfo]);

  // Update user
  const updateUser = useCallback(async (params: any, userId: any): Promise<any> => {
    return await updateUserService(params);
  }, [updateUserService]);

  return {
    user,
    oktaEnabled,
    orgName,
    serverInfo,
    loginUser,
    setUser,
    setUserData,
    changePassword,
    getUser,
    isLoggedIn,
    logoutUser,
    loadUserLimits,
    goToLogin,
    getToken,
    resetPassword,
    sendUserId,
    fetchUserPermissions,
    fetchGraphApiUrl,
    fetchMode,
    fetchMemberAlert,
    isAppoloExists,
    setAppoloExists,
    setGraphQlApi,
    fetchUserByIds,
    fetchServerInfo,
    getServerInfo,
    updateUser,
    fetchUserIfNeeded
  };
};
