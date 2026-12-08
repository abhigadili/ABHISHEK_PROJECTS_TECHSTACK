// loaderState.ts
// Create a global loader state that can be accessed outside React components
export const globalLoaderState = {
  isLoading: false,
  isLogout: false,
  setLoading: (loading: boolean) => {
    globalLoaderState.isLoading = loading;
    // Notify all subscribers
    globalLoaderState.subscribers.forEach(callback => callback(loading));
  },
  setLogout: (isLogoutVal: boolean) => {
    globalLoaderState.isLogout = isLogoutVal;
    globalLoaderState.logoutSubscribers.forEach(callback =>
      callback(isLogoutVal)
    );
  },
  subscribers: new Set<(loading: boolean) => void>(),
  logoutSubscribers: new Set<(isLogoutVal: boolean) => void>(),
  subscribe: (callback: (loading: boolean) => void) => {
    globalLoaderState.subscribers.add(callback);
    return () => {
      globalLoaderState.subscribers.delete(callback);
    };
  },
  logoutSubscribe: (callback: (isLogoutVal: boolean) => void) => {
    globalLoaderState.logoutSubscribers.add(callback);
    return () => {
      globalLoaderState.logoutSubscribers.delete(callback);
    };
  },
};