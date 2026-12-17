import axios from "axios";

import { API_BASE_URL, AUTH_EXPIRED_EVENT, STORAGE_KEYS } from "../utils/constants";

/** Shared axios instance: base URL + bearer token on every request. */
export const api = axios.create({ baseURL: API_BASE_URL, timeout: 30_000 });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(STORAGE_KEYS.token);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired/invalid token on a protected call logs the user out (AuthContext listens for this event).
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url: string = error.config?.url ?? "";
    if (error.response?.status === 401 && !url.startsWith("/auth/login") && !url.startsWith("/auth/register")) {
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  },
);
