import React, { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, TextField, Card } from '@lm-org/rds';
import { useAuth } from '../../hooks/useAuth';

interface LoginForm {
  username: string;
  password: string;
}

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const auth = useAuth();
  const [loginForm, setLoginForm] = useState<LoginForm>({
    username: '',
    password: '',
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (field: keyof LoginForm) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setLoginForm(prev => ({
      ...prev,
      [field]: e.target.value,
    }));
    // Clear error message when user starts typing
    if (errorMessage) {
      setErrorMessage(null);
    }
  };

  const loginFormValid = loginForm.username.trim() !== '' && loginForm.password.trim() !== '';

  const onLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!loginFormValid) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      // Simulate login process
      // In a real app, you would call your authentication API here
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // For demo purposes, accept any non-empty credentials
      if (loginForm.username && loginForm.password) {
        // Set token in session storage
        sessionStorage.setItem('token', 'demo-token-' + Date.now());
        sessionStorage.setItem('user', loginForm.username);
        sessionStorage.setItem('org', loginForm.username.split('/')[0] || 'default');
        
        // Navigate to dashboard
        navigate('/dashboard');
      } else {
        setErrorMessage('Invalid credentials');
      }
    } catch (error: any) {
      setErrorMessage(error?.message || 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Card className="max-w-md w-full p-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Sign in to Earn & Burn</h2>
          <p className="mt-2 text-gray-600">Enter your credentials to access the portal</p>
        </div>

        <form onSubmit={onLoginSubmit} className="space-y-6">
          <div>
            <TextField
              id="username"
              label="Username"
              type="text"
              value={loginForm.username}
              onChange={handleInputChange('username')}
              placeholder="Enter your username"
              required
              fullWidth
            />
          </div>

          <div>
            <TextField
              id="password"
              label="Password"
              type="password"
              value={loginForm.password}
              onChange={handleInputChange('password')}
              placeholder="Enter your password"
              required
              fullWidth
            />
          </div>

          {errorMessage && (
            <div className="text-red-600 text-sm text-center">
              {errorMessage}
            </div>
          )}

          <Button
            type="submit"
            variant="filled"
            fullWidth
            disabled={!loginFormValid || isLoading}
            loading={isLoading}
          >
            {isLoading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Demo: Use any username and password to login
          </p>
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;
