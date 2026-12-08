import { RCX_API_URL } from '../config';
import AuthHelper from './authHelper.js';

// Keep track of pending login request
let pendingLoginRequest = null;

export async function login() {
    // If there's already a login request in progress, return that promise
    if (pendingLoginRequest) {
        return pendingLoginRequest;
    }

    // Create new login request
    pendingLoginRequest = (async () => {
        try {
            const response = await fetch(`${RCX_API_URL}/api/v1/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: 'demo/vgunasekaran',
                    password: 'Password1',
                }),
            });

            if (!response.ok) {
                throw new Error('Login failed');
            }

            const data = await response.json();
            AuthHelper.setToken(data.token);
            return data.token;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        } finally {
            // Clear the pending request after completion (success or failure)
            pendingLoginRequest = null;
        }
    })();

    return pendingLoginRequest;
}

export async function ensureAuthenticated() {
    let token = AuthHelper.getToken();

    if (!token) {
        token = await login();
    }

    return token;
}
