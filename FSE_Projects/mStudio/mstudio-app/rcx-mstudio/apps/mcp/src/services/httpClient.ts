import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { getRestUrl } from '@rcx-mstudio/shared-utils';

// Reusable URL encoder for safe query param handling
class CustomEncoder {
  encodeKey(key: string): string {
    return encodeURIComponent(key);
  }
  encodeValue(value: string): string {
    return encodeURIComponent(value);
  }
  decodeKey(key: string): string {
    return decodeURIComponent(key);
  }
  decodeValue(value: string): string {
    return decodeURIComponent(value);
  }
}

// Handles '+' or special char encoding
class CustomUrlSerializer {
  encodeUrl(url: string): string {
    return url.replace(/\+/gi, '%2B');
  }
}

// Optimized HttpClient
export class HttpClient {
  private axiosInstance: AxiosInstance;
  private serializer = new CustomUrlSerializer();
  private encoder = new CustomEncoder();
  private pendingRequests = 0;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: getRestUrl(),
      headers: { 'Content-Type': 'application/json' },
    });

    // ✅ Request Interceptor (adds headers & params globally)
    this.axiosInstance.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');

  // Ensure headers object exists and is mutable
  config.headers = config.headers || new axios.AxiosHeaders();

  config.headers.set('X-Request-ID', `mcp_${Date.now()}`);
  config.headers.set('Content-Type', 'application/json');

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }

  // Global params
  config.params = {
    ...config.params,
    locale: 'en',
    offset: -new Date().getTimezoneOffset(),
  };

  // Loader logic
  if (this.pendingRequests++ === 0) {
    window.dispatchEvent(new CustomEvent('show-loader'));
  }

  return config;
});


    // ✅ Response Interceptor (handles loader + errors globally)
    this.axiosInstance.interceptors.response.use(
      (response) => {
        this.hideLoader();
        return response;
      },
      async (error: AxiosError) => {
        this.hideLoader();
        throw await this.handleErrorResponse(error);
      }
    );
  }

  // Hide loader when requests complete
  private hideLoader(): void {
    if (--this.pendingRequests <= 0) {
      this.pendingRequests = 0;
      window.dispatchEvent(new CustomEvent('hide-loader'));
    }
  }

  // Handle error responses in a unified way
  private async handleErrorResponse(error: AxiosError): Promise<any> {
    const response = error.response;
    const data = response?.data as any;

    const errorData: any = {
      httpStatusCode: response?.status ?? 0,
      httpStatusText: response?.statusText ?? 'Unknown error',
      url: response?.config?.url ?? '',
      errorMessage: '',
      errorCode: '',
    };

    if (data) {
      if (Array.isArray(data)) {
        errorData.errorMessage = data[0]?.message ?? '';
        errorData.errorCode = data[0]?.code ?? '';
      } else if (typeof data === 'object') {
        errorData.errorMessage =
          data.message || data.errors?.[0]?.message || response?.statusText;
        errorData.errorCode = data.code || data.errors?.[0]?.code;

        if (errorData.errorCode === 2039) {
          errorData.errorMessage =
            'This member might have been merged. Please try again later.';
        }
      }
    }

    // Handle logout errors
    if ([1005, 1008, 1009, 1010].includes(errorData.errorCode)) {
      window.dispatchEvent(
        new CustomEvent('logout-user', { detail: { message: errorData.errorMessage } })
      );
    }

    if (errorData.httpStatusCode === 0) {
      errorData.errorMessage =
        'Network error: Looks like you have an unstable network. Please try again when it stabilizes.';
    }

    return errorData;
  }

  // -------------------------------
  // ✅ Generic Methods (GET, POST, PATCH, DELETE)
  // -------------------------------

  async get<T>(url: string, params?: Record<string, any>): Promise<T> {
    const response: AxiosResponse<T> = await this.axiosInstance.get(
      this.serializer.encodeUrl(url),
      { params }
    );
    return response.data;
  }

  async post<T>(url: string, body?: any, params?: Record<string, any>): Promise<T> {
    const response: AxiosResponse<T> = await this.axiosInstance.post(
      this.serializer.encodeUrl(url),
      body,
      { params }
    );
    return response.data;
  }

  async patch<T>(url: string, body?: any, params?: Record<string, any>): Promise<T> {
    const response: AxiosResponse<T> = await this.axiosInstance.patch(
      this.serializer.encodeUrl(url),
      body,
      { params }
    );
    return response.data;
  }

  async delete<T>(url: string, params?: Record<string, any>): Promise<T> {
    const response: AxiosResponse<T> = await this.axiosInstance.delete(
      this.serializer.encodeUrl(url),
      { params }
    );
    return response.data;
  }

  // Dynamically set base URL if needed
  setBaseUrl(baseUrl: string): void {
    this.axiosInstance.defaults.baseURL = baseUrl;
  }

  // Add or override default headers
  setDefaultHeaders(headers: Record<string, string>): void {
    this.axiosInstance.defaults.headers = {
      ...this.axiosInstance.defaults.headers,
      ...headers,
    };
  }
}

// Singleton export
export const httpClient = new HttpClient();
