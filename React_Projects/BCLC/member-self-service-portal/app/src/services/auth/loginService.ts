import AuthHelper from './authHelper';

let pendingLoginRequest: Promise<string> | null = null;

export async function login(endPoint: string) {

    if (pendingLoginRequest) {
        return pendingLoginRequest;
    }

    pendingLoginRequest = (async () => {
        try {
            const response = await fetch(`${endPoint}/api/v1/login`, {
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
            pendingLoginRequest = null;
        }
    })();

    return pendingLoginRequest;
}

export async function ensureAuthenticated(endPoint: string) {
    let token = AuthHelper.getToken();

    if (!token) {
        token = await login(endPoint);
    }

    return token;
}