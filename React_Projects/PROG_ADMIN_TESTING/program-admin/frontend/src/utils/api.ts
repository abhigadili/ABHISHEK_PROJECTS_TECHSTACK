import axios from 'axios';

// Create an Axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL, // Replace with your API base URL
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor
api.interceptors.request.use(
  (config: any) => {
    // Retrieve the token from local storage
    const accessToken = sessionStorage.getItem('token');
    // const idToken = localStorage.getItem('idToken') ?? '';
    // const refreshToken = localStorage.getItem('refreshToken') ?? '';
    // const loyaltyId = localStorage.getItem('loyaltyId') ?? '';

    // If the token exists, add it to the Authorization header
    if (accessToken) {
      config.headers = {
        ...config.headers,
        Authorization: 'Bearer ' + accessToken,   // Auth token in Bearer format
        // idToken: idToken,                   // ID token
        // refreshToken: refreshToken,         // Refresh token
        // loyaltyId: loyaltyId,               // Loyalty ID
      };
    }

    return config;
  },
  (error) => {
    // Handle errors before the request is sent
    return Promise.reject(error);
  }
);

// Add a response interceptor (optional)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle errors globally
    if (error.response?.status === 401) {
      console.error('Unauthorized! Redirecting to login...');
      sessionStorage.clear();
      window.location.href = '/login';
      // Add logic to redirect to the login page or refresh token
    }
    return Promise.reject(error);
  }
);

export default api;
