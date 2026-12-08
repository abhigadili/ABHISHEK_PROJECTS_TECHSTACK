export interface LoginModel {
  username: string;
  password: string;
  org?: string;
}

export interface UserPermissions {
  [key: string]: {
    [key: string]: boolean;
  };
}

export interface PathPermissionMap {
  [resource: string]: {
    [action: string]: {
      [permission: string]: string[];
    };
  };
}

export interface AuthUser {
  login?: string;
  email?: string;
  userProfile?: {
    login: string;
    email: string;
  };
  [key: string]: any;
}

export interface AuthState {
  user: AuthUser;
  permissions: UserPermissions;
  oktaEnabled: string;
  orgName: string;
  serverInfo: any;
}

export interface ServerInfo {
  version?: string;
  environment?: string;
  [key: string]: any;
}

export interface LogoutResponse {
  logoutRedirect?: string;
  idToken?: string;
  [key: string]: any;
}

export interface AuthConfig {
  REST_URL: string;
  LOGOUT_REDIRECT_URI?: string;
}
