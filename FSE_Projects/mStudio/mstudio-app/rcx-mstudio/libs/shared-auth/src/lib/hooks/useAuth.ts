import { useState, useCallback } from 'react';
import {
  LoginModel,
  AuthState,
  LogoutResponse,
  PathPermissionMap,
  AuthConfig,
} from '../types/auth.types';
import {
  getToken,
  setToken,
  isAuthenticated as checkAuthenticated,
  getOrg,
  setOrg,
  setUsername,
  getIdToken,
  isOktaEnabled,
  clearAuthData,
} from '../utils/token.utils';
import { getRestUrl } from '../../../../shared-utils/src/lib/utils/validation.utils';

export interface UseAuthOptions {
  config: AuthConfig;
  axiosInstance: any; // You can make this more type-safe based on your axios setup
  dispatch?: any; // Redux dispatch if needed
  setAuthenticatedAction?: (payload: any) => any; // Redux action
  setPermissionsAction?: (payload: any) => any; // Redux action
  userPermissionsSelector?: any; // Redux selector value
  pathPermissionMap?: PathPermissionMap;
  setServerInfoAction?: (payload: any) => any;
  serverInfoSelector?: any;
}

export const useAuth = (options: UseAuthOptions) => {
  const {
    config,
    axiosInstance,
    dispatch,
    setAuthenticatedAction,
    setPermissionsAction,
    userPermissionsSelector,
    pathPermissionMap = {},
    setServerInfoAction,
    serverInfoSelector
  } = options;

  const [state, setState] = useState<AuthState>({
    user: {},
    permissions: {},
    oktaEnabled: 'false',
    orgName: '',
    serverInfo: undefined,
  });

  /**
   * Get authentication token
   */
  const getAuthToken = useCallback(() => {
    return getToken();
  }, []);

  /**
   * Check if user is logged in
   */
  const isLoggedIn = useCallback((): boolean => {
    // Skip token check for reset password page
    if (window.location.pathname === '/reset-password') {
      return false;
    }

    const loggedIn = checkAuthenticated();
    const orgName = getOrg() || '';
    const oktaEnabled = isOktaEnabled() ? 'true' : 'false';

    if (loggedIn) {
      if (state.oktaEnabled !== oktaEnabled || state.orgName !== orgName) {
        setState((prev) => ({ ...prev, oktaEnabled, orgName }));
      }
    }
    return loggedIn;
  }, [state.oktaEnabled, state.orgName]);

  /**
   * Login user with credentials
   */
  const loginUser = useCallback(
    async (user: LoginModel) => {
      const response: any = await axiosInstance.post(
        `${config.REST_URL}/login`,
        user
      );

      const token = response.data?.token;
      if (token) {
        setToken(token);
        setOrg(user.username.split('/')[0]);
        setUsername(user.username);

        // Dispatch Redux action if provided
        if (dispatch && setAuthenticatedAction) {
          dispatch(setAuthenticatedAction({ token }));
        }
      }

      return response.data;
    },
    [config.REST_URL, axiosInstance, dispatch, setAuthenticatedAction]
  );

  /**
   * Fetch user permissions from API
   */
  const fetchUserPermissions = useCallback(async () => {
    // If permissions exist and are not empty, return them
    if (
      userPermissionsSelector &&
      Object.keys(userPermissionsSelector).length > 0
    ) {
      setState((prev) => ({ ...prev, permissions: userPermissionsSelector }));
      return userPermissionsSelector;
    } else if (isLoggedIn()) {
      // If no permissions exist or they're empty, make API call
      try {
        const response: any = await axiosInstance.get(`api/acl/permissions`);
        const permissions = response.data?.permissions || {};
        setState((prev) => ({ ...prev, permissions }));

        // Dispatch Redux action if provided
        if (dispatch && setPermissionsAction) {
          dispatch(setPermissionsAction({ permissions }));
        }

        return permissions;
      } catch (err: any) {
        if (err?.response?.data?.errorCode === 1104) {
          // Clear auth data without calling logoutUser to avoid circular dependency
          clearAuthData();
          // window.location.href = 'https://rcx-mstudio.qa.rcx-dev7.lmvi.net' + '/login';
          window.location.href = getRestUrl(true) + '/login';
        }
        throw err;
      }
    }
    return {};
  }, [
    userPermissionsSelector,
    isLoggedIn,
    axiosInstance,
    dispatch,
    setPermissionsAction,
  ]);

  /**
   * Set user details in state
   */
  const setUser = useCallback(async () => {
    try {
      if(!config.REST_URL || !localStorage.getItem('token')){
        return {};
      }
      const response = await axiosInstance.get(
        `${config.REST_URL}/api/myaccount`
      );
      const user: any = response.data || {};
      const userDetails = {
        login: user.login,
        email: user.email,
      };
      user.userProfile = userDetails;
      setState((prev) => ({ ...prev, user }));
      return user;
    } catch (error) {
      console.error('Error setting user:', error);
      throw error;
    }
  }, [config.REST_URL, axiosInstance]);

  /**
   * Get user details
   */
  const getUser = useCallback(
    async (field?: string): Promise<any> => {
      let user = state.user;
      if (!Object.keys(user).length) {
        user = await setUser();
      }
      return field ? user[field] : user;
    },
    [state.user, setUser]
  );

  /**
   * Navigate to login page
   */
  const goToLogin = useCallback(
    (response: LogoutResponse) => {
      if (response && response.logoutRedirect) {
        const idToken = response.idToken || '';

        const postLogoutRedirectUri =
          config.LOGOUT_REDIRECT_URI || getRestUrl(true);

        let redirectUrl = response.logoutRedirect;
        const params = new URLSearchParams();

        params.append('post_logout_redirect_uri', postLogoutRedirectUri);

        if (idToken) {
          params.append('id_token_hint', idToken);
        }

        redirectUrl = `${redirectUrl}?${params.toString()}`;

        window.location.href = redirectUrl;
      } else {
        window.location.href = getRestUrl(true) + '/login';
      }
    },
    [config.LOGOUT_REDIRECT_URI]
  );

  /**
   * Logout user
   */
  const logoutUser = useCallback(async () => {
    if (!isLoggedIn()) {
      clearAuthData();
      goToLogin({});
      return;
    }

    setState((prev) => ({ ...prev, user: {} }));
    const idToken = getIdToken();
    const oktaEnabled = isOktaEnabled();

    

    try {
      const response = await axiosInstance.get(
        `${config.REST_URL}/api/logout`
      );
      clearAuthData();
      const responseData: any = response.data || {};

      if (idToken && oktaEnabled) {
        responseData.idToken = idToken;
      }

      goToLogin(responseData);
    } catch (error: any) {
      goToLogin({});
    }
  }, [isLoggedIn, goToLogin, config.REST_URL, axiosInstance]);

  /**
   * Fetch server information
   */
  const fetchServerInfo = useCallback(async () => {
    const response = await axiosInstance.get(`${config.REST_URL}/serverinfo`);
    const serverInfo = response.data;
    setState((prev) => ({ ...prev, serverInfo }));
    if (dispatch && setServerInfoAction && serverInfo) {
      dispatch(setServerInfoAction({ serverInfo }));
    }
    
    return serverInfo;
  }, [config.REST_URL, axiosInstance, dispatch, setServerInfoAction]);

  /**
   * Get server information
   */
  const getServerInfo = useCallback(async () => {
    if (serverInfoSelector) {
      return serverInfoSelector;
    }
    
    if (!state.serverInfo) {
      return await fetchServerInfo();
    }
    return state.serverInfo;
  }, [serverInfoSelector, state.serverInfo, fetchServerInfo]);

  /**
   * Reset password
   */
  const resetPassword = useCallback(
    async (params: any) => {
      const response = await axiosInstance.post(
        `${config.REST_URL}/reset-password?client=fxui`,
        params
      );
      return response.data;
    },
    [config.REST_URL, axiosInstance]
  );

  /**
   * Send user ID (forgot username)
   */
  const sendUserId = useCallback(
    async (params: any) => {
      const response = await axiosInstance.post(
        `${config.REST_URL}/send-userid?locale=en`,
        params
      );
      return response.data;
    },
    [config.REST_URL, axiosInstance]
  );

  return {
    user: state.user,
    permissions: state.permissions,
    oktaEnabled: state.oktaEnabled,
    orgName: state.orgName,
    serverInfo: state.serverInfo,
    loginUser,
    logoutUser,
    isLoggedIn,
    getToken: getAuthToken,
    getUser,
    setUser,
    fetchUserPermissions,
    getServerInfo,
    resetPassword,
    sendUserId,
    pathPermissionMap,
  };
};
