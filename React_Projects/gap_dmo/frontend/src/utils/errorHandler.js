import { showToast } from '../components/shared/Toast';

export function handleError(error) {
    const errorMessage = getErrorMessage(error);
    showToast.error(errorMessage);
}

export function getErrorMessage(error, fallbackMessage) {
    if (typeof error === 'string') {
        return error;
    }

    if (error && error.message) {
        return error.message;
    }

    if (!error) return 'An unknown error occurred.';

    // Check if errors array exists and has messages
    if (error.errors && Array.isArray(error.errors) && error.errors.length > 0) {
        return error.errors[0].message || 'An error occurred.';
    }

    // Check if data.status is "Error" but no specific error message
    if (error.data && error.data.status === 'Error') {
        return 'An error occurred during the process.';
    }

    return fallbackMessage || 'Something went wrong.';
}

export const ERROR_MESSAGES = {
    NETWORK:
        'Unable to connect to the server. Please check your internet connection.',
    UNAUTHORIZED: 'Your session has expired. Please sign in again.',
    FORBIDDEN: "You don't have permission to perform this action.",
    NOT_FOUND: 'The requested resource was not found.',
    SERVER: 'An unexpected error occurred. Please try again later.',
    VALIDATION: 'Please check your input and try again.',
    DEFAULT: 'Something went wrong. Please try again.',
};

export function getScenarioBasedErrorMessage(error) {
    const errorObj = error || {};

    switch (errorObj.status) {
        case 401:
            return ERROR_MESSAGES.UNAUTHORIZED;
        case 403:
            return ERROR_MESSAGES.FORBIDDEN;
        case 404:
            return ERROR_MESSAGES.NOT_FOUND;
        case 422:
            return ERROR_MESSAGES.VALIDATION;
        case 500:
            return ERROR_MESSAGES.SERVER;
        default:
            if (!window.navigator.onLine) {
                return ERROR_MESSAGES.NETWORK;
            }
            return ERROR_MESSAGES.DEFAULT;
    }
}