/**
 * Get authentication token from sessionStorage
 */
export const getToken = (): string | null => {
  return sessionStorage.getItem('token');
};

/**
 * Set authentication token in sessionStorage
 */
export const setToken = (token: string): void => {
  sessionStorage.setItem('token', token);
};

/**
 * Remove authentication token from sessionStorage
 */
export const removeToken = (): void => {
  sessionStorage.removeItem('token');
};

/**
 * Check if user is logged in by verifying token exists
 */
export const isAuthenticated = (): boolean => {
  return !!getToken();
};

/**
 * Get organization name from sessionStorage
 */
export const getOrg = (): string | null => {
  return sessionStorage.getItem('org');
};

/**
 * Set organization name in sessionStorage
 */
export const setOrg = (org: string): void => {
  sessionStorage.setItem('org', org);
};

/**
 * Remove organization from sessionStorage
 */
export const removeOrg = (): void => {
  sessionStorage.removeItem('org');
};

/**
 * Get username from sessionStorage
 */
export const getUsername = (): string | null => {
  return sessionStorage.getItem('user');
};

/**
 * Set username in sessionStorage
 */
export const setUsername = (username: string): void => {
  sessionStorage.setItem('user', username);
};

/**
 * Remove username from sessionStorage
 */
export const removeUsername = (): void => {
  sessionStorage.removeItem('user');
};

/**
 * Get ID token from sessionStorage (for Okta)
 */
export const getIdToken = (): string | null => {
  return sessionStorage.getItem('idtoken');
};

/**
 * Set ID token in sessionStorage (for Okta)
 */
export const setIdToken = (idToken: string): void => {
  sessionStorage.setItem('idtoken', idToken);
};

/**
 * Remove ID token from sessionStorage
 */
export const removeIdToken = (): void => {
  sessionStorage.removeItem('idtoken');
};

/**
 * Check if Okta is enabled
 */
export const isOktaEnabled = (): boolean => {
  return sessionStorage.getItem('oktaEnabled') === 'true';
};

/**
 * Set Okta enabled flag
 */
export const setOktaEnabled = (enabled: boolean): void => {
  sessionStorage.setItem('oktaEnabled', enabled.toString());
};

/**
 * Clear all authentication data from sessionStorage
 */
export const clearAuthData = (): void => {
  removeToken();
  removeOrg();
  removeUsername();
  removeIdToken();
  sessionStorage.removeItem('RCX_username');
  sessionStorage.removeItem('userLimits');
};
