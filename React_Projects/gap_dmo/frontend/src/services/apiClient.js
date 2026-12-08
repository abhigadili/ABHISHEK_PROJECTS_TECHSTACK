import AuthHelper from './authHelper';
import { eventBus } from './eventBus';
import { handleError } from '../utils/errorHandler';
import { login } from './loginService';

class ApiClient {
    static async request(url, options = {}) {
        try {
            let token = AuthHelper.getToken();

            const headers = {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'Authorization': `Bearer ${token}`,
                ...options.headers,
            };

            const response = await fetch(url, {
                ...options,
                headers,
            });

            // Handle 401 Unauthorized error
            if (response.status === 401 || response.statusText === 'Forbidden') {
                AuthHelper.removeToken();

                try {
                    const newToken = await login();

                    const retryResponse = await fetch(url, {
                        ...options,
                        headers: {
                            ...headers,
                            'Authorization': `Bearer ${newToken}`,
                        },
                    });

                    if (!retryResponse.ok) {
                        throw {
                            message: getScenarioBasedErrorMessage({ status: retryResponse.status }),
                            status: retryResponse.status,
                        };
                    }

                    return retryResponse.json();
                } catch (retryError) {
                    console.error('Token refresh failed:', retryError);
                    handleError({
                        message: 'Session expired. Please refresh the page and try again.',
                        status: 401,
                    });
                    throw retryError;
                }
            }

            if (response.status === 204) {
                // Handle 204 No Content response
                return null; // or return an empty object {} depending on your use case
            }

            if (!response.ok) {
                const error = await response.json().catch(() => ({
                    message: 'An unexpected error occurred',
                    status: response.status
                }));
                handleError(error);
                throw error;
            }

            return response.json();
        } catch (error) {
            console.error('API request error:', error);
            handleError(error);
            throw error;
        }
    }

    static async get(url, options = {}) {
        return this.request(url, { ...options, method: 'GET' });
    }

    static async post(url, data, options = {}) {
        const response = await this.request(url, {
            ...options,
            method: 'POST',
            body: JSON.stringify(data),
        });

        if (url.includes('/api/v1/activity')) {
            eventBus.emit('member-activity');
        }

        return response;
    }

    static async put(url, data, options = {}) {
        return this.request(url, {
            ...options,
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    static async patch(url, data, options = {}) {
        return this.request(url, {
            ...options,
            method: 'PATCH',
            body: JSON.stringify(data),
        });
    }

    static async delete(url, options = {}) {
        return this.request(url, { ...options, method: 'DELETE' });
    }
}

export default ApiClient;