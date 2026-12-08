import { useAuth } from '../../hooks/useAuth';
import { useToken } from '../../hooks/useToken';
import { useAlert } from '../../hooks/useAlert';
import cuid from 'cuid';
import { useLoaderContext } from '../../components/Loader/LoaderContext';
import { useSidenav } from '../../contexts/SidenavContext';

/**
 * RCX Error class
 */
export class RcxError {
  httpStatusCode: number = 0;
  httpStatusText: string = '';
  url: string = '';
  errorMessage: string = '';
  errorCode: number = 0;
  name: string = '';
  message: string = '';
  code: number = 0;
  description: string = '';
  data: any;
  status: any;
  errors: any;
}

interface HttpRequest {
  url: string;
  method?: string;
  headers?: HeadersInit;
  body?: any;
  params?: Record<string, string>;
}

interface HttpResponse {
  ok: boolean;
  status: number;
  statusText: string;
  url: string;
  json: () => Promise<any>;
  text: () => Promise<string>;
}

/**
 * Token Interceptor
 * Handles authentication tokens, loaders, and error responses
 */
export const useTokenInterceptor = () => {
  const { getUser } = useAuth();
  const { getAccessToken, isTokenExpired, clearTokens, refreshToken } = useToken();
  const { setIsLoading } = useLoaderContext();
  const { closeSidenav } = useSidenav();
  const { errorAlert } = useAlert();
  
  let _pendingRequests = 0;

  const interceptRequest = async (request: HttpRequest): Promise<HttpRequest> => {
    const user = getUser();

    _pendingRequests++;
    if (_pendingRequests === 1) {
      setIsLoading(true);
    }

    // Skip token refresh for certain URLs
    if (shouldSkipTokenRefresh(request.url)) {
      return handleRequest(request);
    }

    // Check if token is expired and needs refresh (only applies when OKTA is enabled)
    if (sessionStorage.getItem('refreshToken') && sessionStorage.getItem('oktaEnabled') === 'true' && isTokenExpired()) {
      try {
        await refreshToken();
        // After token refresh, proceed with the request using the new token
        return handleRequest(request);
      } catch (error: any) {
        // Only log out if this is a genuine refresh failure, not a "refresh in progress" error
        if (error !== 'Token refresh already in progress') {
          clearTokens();
          errorAlert('Your session has expired. Please log in again.');
          closeSidenav();
          // Logout user - this would need to be implemented
          window.location.href = '/login';
        }

        // Ensure the loader is turned off in case of error
        _pendingRequests--;
        if (_pendingRequests === 0) {
          setIsLoading(false);
        }

        throw error;
      }
    }

    // Token is still valid, proceed with the request
    return handleRequest(request);
  };

  const handleRequest = (request: HttpRequest): HttpRequest => {
    const authToken = getAccessToken();
    
    return {
      ...request,
      headers: {
        ...request.headers,
        'Authorization': `Bearer ${authToken}`,
        'X-Request-ID': `mcp_${cuid()}`
      },
      params: {
        ...request.params,
        locale: 'en',
        offset: `${-(new Date().getTimezoneOffset())}`
      }
    };
  };

  const interceptResponse = async (response: Response): Promise<Response> => {
    try {
      if (!response.ok) {
        await handleErrorResponse(response);
      }

      // Finalize loader
      _pendingRequests--;
      if (_pendingRequests === 0) {
        setIsLoading(false);
      }

      return response;
    } catch (error) {
      // Finalize loader on error
      _pendingRequests--;
      if (_pendingRequests === 0) {
        setIsLoading(false);
      }
      throw error;
    }
  };

  const handleErrorResponse = async (response: Response): Promise<void> => {
    const error: RcxError = new RcxError();
    error.httpStatusCode = response.status;
    error.httpStatusText = response.statusText;
    error.url = response.url;

    try {
      const body = await response.json();
      
      // Handle error response with error object
      if (body.error) {
        const errorCode = body.error.code;
        const errorMessage = body.error.message;
        
        // Handle specific error codes that require logout
        if (errorCode === 1005 || errorCode === 1008 || errorCode === 1009 || errorCode === 1010 || errorMessage === 'UNAUTHORIZED') {
          errorAlert(errorMessage || 'Unauthorized');
          setTimeout(() => {
            closeSidenav();
            // Logout user - this would need to be implemented
            window.location.href = '/login';
          }, 200);
        }
        
        // Handle error code 2039
        if (errorCode === 2039) {
          error.errorCode = 2039;
          error.errorMessage = 'This member might have been merged. Please try again later.';
          throw error;
        }
        
        error.errorCode = errorCode;
        error.errorMessage = errorMessage;
      } else if (Array.isArray(body) && body.length > 0) {
        // Handle array of errors
        error.errorMessage = body[0].message;
        error.errorCode = body[0].code;
      } else if (body.message) {
        // Handle single error object
        error.errorMessage = body.message;
        error.errorCode = body.code;
      } else if (body.errors && body.errors[0]) {
        // Handle errors array
        error.errorMessage = body.errors[0].message;
        error.errorCode = body.errors[0].code;
      }
    } catch (parseError) {
      // If JSON parsing fails, try to get text
      try {
        const text = await response.text();
        error.errorMessage = text || response.statusText;
      } catch (textError) {
        error.errorMessage = response.statusText || 'Unknown error';
      }
    }

    // Handle network errors
    if (response.status === 0) {
      error.httpStatusCode = 0;
      error.errorMessage = 'Network error: Looks like you have an unstable network at the moment, please try again when network stabilizes';
      error.errorCode = 0;
      throw error;
    }

    // If we have an error code or message, throw the error
    if (error.errorCode || error.errorMessage) {
      throw error;
    }
  };

  const shouldSkipTokenRefresh = (url: string): boolean => {
    const skipUrls = [
      '/login',
      '/logout',
      '/refresh-token',
      '/int-login',
      '/callback',
      '/api/logout'
    ];
    
    return skipUrls.some(skipUrl => url.includes(skipUrl));
  };

  return { 
    interceptRequest, 
    interceptResponse, 
    handleErrorResponse 
  };
};

export default useTokenInterceptor;

