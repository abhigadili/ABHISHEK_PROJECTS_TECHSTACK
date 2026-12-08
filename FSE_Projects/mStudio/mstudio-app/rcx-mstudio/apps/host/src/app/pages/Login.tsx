import { Button, Card, TextField, Checkbox } from '@lm-org/rds';
import {
  login,
  useAppDispatch,
  useAppSelector,
} from '@rcx-mstudio/shared-components';
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
// Import the AuthContext to access configuration
import { useAuthContext } from '../../../../feedx/src/AppConfig';
// Import setPermissions to store permissions in Redux
import { setPermissions } from '../../../../feedx/src/redux/slices/commonServiceSlice';
// Import ReactorCX logo
const logoImage = 'https://loyaltymethodslogo.s3.us-east-2.amazonaws.com/ReactorCX_Logo_Master/ReactorCX_Logo_Master/default/rcx-full-color.svg';

export const Login: React.FC = () => {
  // Get configuration through the context
  const { config, isLoading: configLoading } = useAuthContext();
  const isOktaEnabled = config?.OKTA_ENABLED;
  // Check if we're in local development
  const isLocalDevelopment = window.location.hostname === 'localhost';
  
  // Form display state
  const [showForm, setShowForm] = useState<'Login' | 'ForgotPassword' | 'ForgotUsername'>('Login');
  
  // Form values
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [userID, setUserID] = useState('');
  const [email, setEmail] = useState('');
  
  // Messages
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const selectedApp = useAppSelector(
    (state: { app: { selectedApp: string } }) => state.app.selectedApp
  );
  const [searchParams] = useSearchParams();

  const hasFxUiRead = (
    permissions: Record<string, Record<string, boolean>>
  ): boolean => {
    if (!permissions) return false;
    const user = permissions['User'];
    const fx = permissions['FX_UI'];
    const mcp = permissions['MCPUI'];
    /** As of now we are allowing access to the UI if the user has read access to the User model or the FX_UI or MCPUI model.
     But in furute we need to add more models to the UI access and USER read access is with any other application Access is mandatory. */
    return !!(user && user['read'] || (fx && fx['read'] || mcp && mcp['read']));
  };

  

  useEffect(() => {
    // Don't proceed until config is loaded
    if (configLoading || !config) return;
    
    if (isOktaEnabled) {
      // Store the return URL in session storage before redirecting to Okta
      const returnUrl = searchParams.get('returnUrl');
      if (returnUrl) {
        sessionStorage.setItem('returnUrl', decodeURIComponent(returnUrl));
      }
      
      // Get the API base URL from config
      const apiBaseUrl = config?.REST_URL || '';
      
      // Use the int-login endpoint from the API server
      window.location.href = `${apiBaseUrl}/int-login`;
    }
  }, [isOktaEnabled, searchParams, config, configLoading]);

  // Helper functions
  const clearMessages = () => {
    setInfoMessage('');
    setError('');
  };

  const goToLogin = () => {
    clearMessages();
    setShowForm('Login');
  };

  const goToForgotPassword = () => {
    clearMessages();
    setShowForm('ForgotPassword');
  };

  const goToForgotUsername = () => {
    clearMessages();
    setShowForm('ForgotUsername');
  };

  // Form submission handlers
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError('Username and password are required');
      return;
    }

    setSubmitting(true);
    try {
      const user = { username, password, locale: 'en' } as const;
      // Login
      // Use the REST_URL from config
      const apiBaseUrl = config?.REST_URL || '';
        
      const loginResp = await axios.post(
        `${apiBaseUrl}/login`,
        user
      );
      const token: string | undefined = loginResp?.data?.token;
      if (!token) {
        throw new Error('Invalid login response');
      }

      const org = username.split('/')[0];
      localStorage.setItem('token', token);
      localStorage.setItem('user', username);
      localStorage.setItem('org', org);

      // Also set sessionStorage for FeedX compatibility
      sessionStorage.setItem('token', token);
      sessionStorage.setItem('user', username);
      sessionStorage.setItem('org', org);

      // Fetch permissions
      const permsResp = await axios.get(
        `${apiBaseUrl}/api/acl/permissions`,
        {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            locale: 'en',
            offset: String(-new Date().getTimezoneOffset()),
          },
        }
      );
      const permissions = permsResp?.data?.permissions || {};

      // Check access to Feedx UI
      if (!hasFxUiRead(permissions)) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('org');
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
        sessionStorage.removeItem('org');
        setError(
          'You do not have access to MStudio Portal UI. Please contact your system administrator.'
        );
        return;
      }

      // Store permissions in Redux store
      dispatch(setPermissions({ permissions }));

      // Mark authenticated in host shell
      dispatch(login());

      // Get return URL from query params and redirect
      // Since token is already stored in localStorage, we can navigate immediately
      const returnUrl = searchParams.get('returnUrl');
      if (returnUrl && isOktaEnabled) {
        const decodedUrl = decodeURIComponent(returnUrl);
        // Prevent redirect loop with logout page
        if (decodedUrl === '/logout') {
          navigate(`/${selectedApp}/dashboard`);
        } else {
          navigate(decodedUrl);
        }
      } else {
        navigate(`/${selectedApp}/dashboard`);
      }
    } catch (err: unknown) {
      const error = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to login, please try again';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (!userID) {
      setError('User ID is required');
      return;
    }

    setSubmitting(true);
    try {
      const apiBaseUrl = config?.REST_URL || '';
      const params = {
        userID,
      };

      const response = await axios.post(`${apiBaseUrl}/reset-password?client=fxui`, params);

      setInfoMessage(
        response.data?.message ||
          'If the user you entered was a valid one, you should receive an email with further instructions.'
      );
    } catch (err: unknown) {
      const error = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to reset password, please try again';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGetUserId = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (!email) {
      setError('Email is required');
      return;
    }

    // Email validation
    const emailRegex = /^([a-zA-Z0-9_.+-])+\@(([a-zA-Z0-9-])+\.)+([a-zA-Z0-9]{2,4})+$/;
    if (!emailRegex.test(email)) {
      setError('Invalid email address');
      return;
    }

    setSubmitting(true);
    try {
      const apiBaseUrl = config?.REST_URL || '';
      const params = {
        email,
        client: 'fxui',
        locale: 'en',
      };

      const response = await axios.post(`${apiBaseUrl}/send-userid?locale=en`, params);

      setInfoMessage(
        response.data?.message ||
          'If the email you entered was a valid one, you should receive an email with further instructions.'
      );
    } catch (err: unknown) {
      const error = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to send user ID, please try again';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  // If still loading config or redirecting to Okta, show loading state
  if (configLoading) {
    return (
      <div className="min-h-screen flex w-full">
        {/* Left Column - Promotional Content Skeleton */}
        <div className="hidden lg:flex flex-col p-8 justify-center bg-gray-100 lg:w-3/5 min-h-screen">
          <div className="flex flex-col gap-4 max-w-3xl mx-auto justify-center h-full">
            {/* Context Heading Skeleton */}
            <div className="text-center mb-8">
              <div className="flex items-center justify-center gap-4 mb-3">
                <div className="w-12 h-12 bg-gray-300 rounded animate-pulse"></div>
                <div className="w-24 h-8 bg-gray-300 rounded animate-pulse"></div>
              </div>
              <div className="w-64 h-5 bg-gray-200 rounded mx-auto animate-pulse"></div>
            </div>
            
            {/* SOC 2 Compliance Section Skeleton */}
            <div className="mb-6 p-6 rounded-xl bg-white border border-gray-200">
              <div className="flex items-center mb-4">
                <div className="w-16 h-16 bg-gray-300 rounded-lg mr-4 animate-pulse"></div>
                <div className="flex-1">
                  <div className="w-48 h-6 bg-gray-300 rounded mb-2 animate-pulse"></div>
                  <div className="w-32 h-4 bg-gray-200 rounded-full animate-pulse"></div>
                </div>
              </div>
              <div className="w-full h-4 bg-gray-200 rounded mb-2 animate-pulse"></div>
              <div className="w-3/4 h-4 bg-gray-200 rounded mb-2 animate-pulse"></div>
              <div className="w-5/6 h-4 bg-gray-200 rounded animate-pulse"></div>
            </div>
            
            {/* Enterprise-Grade Security Section Skeleton */}
            <div className="mb-6 p-6 rounded-xl bg-white border border-gray-200">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-gray-300 rounded-lg mr-3 animate-pulse"></div>
                <div>
                  <div className="w-48 h-6 bg-gray-300 rounded mb-1 animate-pulse"></div>
                  <div className="w-40 h-4 bg-gray-200 rounded animate-pulse"></div>
                </div>
              </div>
              
              {/* Security Features Grid Skeleton */}
              <div className="grid grid-cols-4 gap-3">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="flex items-center mb-2">
                      <div className="w-3 h-3 bg-gray-300 rounded-full mr-2 animate-pulse"></div>
                      <div className="w-20 h-4 bg-gray-300 rounded animate-pulse"></div>
                    </div>
                    <div className="w-full h-3 bg-gray-200 rounded mb-1 animate-pulse"></div>
                    <div className="w-3/4 h-3 bg-gray-200 rounded mb-1 animate-pulse"></div>
                    <div className="w-1/2 h-3 bg-gray-200 rounded animate-pulse"></div>
                  </div>
                ))}
              </div>
            </div>
            

          </div>
          
          {/* Trusted Partners Skeleton - Sticky Bottom */}
          <div className="mt-auto p-6 mb-6">
            <div className="w-48 h-4 bg-gray-300 rounded mb-4 mx-auto animate-pulse"></div>
            <div className="flex items-center justify-center gap-12">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="w-20 h-8 bg-gray-300 rounded animate-pulse"></div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Right Column - Login Interface Skeleton */}
        <div className="flex flex-col items-center justify-center p-8 relative pt-0 lg:w-2/5 min-h-screen">
          {/* Main Content */}
          <div className="flex flex-col items-center w-full -mt-36">
            {/* Logo Skeleton */}
            <div className="w-48 h-12 bg-gray-300 rounded mb-8 animate-pulse"></div>
            
            {/* Login Form Card Skeleton */}
            <div className="rounded-xl p-8 w-full max-w-md border border-gray-200 bg-gray-50 h-96">
              {/* Title Skeleton */}
              <div className="h-6 bg-gray-300 rounded mb-6 w-32 mx-auto animate-pulse"></div>
              
              {/* Form Fields Skeleton */}
              <div className="space-y-4">
                {/* Username Input Skeleton */}
                <div className="space-y-2">
                  <div className="h-4 w-32 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-12 bg-gray-200 rounded-md animate-pulse"></div>
                </div>
                
                {/* Password Input Skeleton */}
                <div className="space-y-2">
                  <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                  <div className="h-12 bg-gray-200 rounded-md animate-pulse"></div>
                </div>
                
              
                
                {/* Sign In Button Skeleton */}
                <div className="h-11 bg-gray-300 rounded-md animate-pulse mt-0"></div>
              </div>
              
              {/* Links Section Skeleton */}
              <div className="mt-6 flex items-center justify-between">
                <div className="w-32 h-4 bg-gray-200 rounded animate-pulse"></div>
                <div className="w-28 h-4 bg-gray-200 rounded animate-pulse"></div>
              </div>
              
              {/* Spacer to maintain consistent height */}
              <div className="mt-8 flex-1"></div>
            </div>
          </div>
          
          {/* Footer Skeleton - Sticky Bottom */}
          <div className="absolute bottom-0 left-0 right-0 p-8 text-center">
            <div className="flex items-center justify-center space-x-4 mb-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="w-20 h-4 bg-gray-200 rounded animate-pulse"></div>
              ))}
            </div>
            <div className="w-48 h-3 bg-gray-200 rounded mx-auto animate-pulse"></div>
          </div>
        </div>
      </div>
    );
  }
  
  // If Okta is enabled, show a loading state while redirecting
  if (isOktaEnabled) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <Card className="max-w-md w-full p-8">
          <div className="text-center mb-8">
            <img
              className="mx-auto mb-6 w-48 h-auto"
              src={logoImage}
              alt="ReactorCX mStudio"
            />
            <h2 className="text-2xl font-bold text-gray-900">Redirecting to Okta</h2>
            <p className="mt-2 text-gray-600">Please wait while we redirect you to the login page...</p>
          </div>
        </Card>
      </div>
    );
  }
    
  return (
    <div className="min-h-screen flex w-full">
      {/* Left Column - Promotional Content */}
      <div className="hidden lg:flex flex-col p-8 justify-center bg-gray-100 lg:w-3/5 min-h-screen">
        <div className="flex flex-col gap-4 max-w-3xl mx-auto justify-center h-full">
           {/* Context Heading */}
           <div className="text-center mb-4">
             <div className="flex items-center justify-center gap-4 mb-3">
               <img
                 className="w-48"
                 src={logoImage}
                 alt="ReactorCX mStudio"
               />
               <h1 className="text-2xl font-bold text-gray-900">mStudio</h1>
             </div>
           </div>
           
           {/* SOC 2 Compliance Section */}
           <div className="mb-6 p-6 rounded-xl bg-white border border-gray-200">
             <div className="flex items-center mb-4">
               <div className="w-16 h-16 rounded-lg flex items-center justify-center mr-4">
                 <img 
                   src="https://loyaltymethods.com/wp-content/uploads/2024/05/s0c-2.svg" 
                   alt="SOC 2 Compliance" 
                 />
               </div>
               <div className="flex-1">
                 <h3 className="text-xl font-bold text-gray-900 mb-1">SOC 2 Type II Compliant</h3>
                 <div className="inline-flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                   <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                     <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                   </svg>
                   Security Verified & Audited
                 </div>
               </div>
             </div>
             <p className="text-gray-600 text-sm leading-relaxed">
               ReactorCX has successfully completed its SOC 2® audit, demonstrating our commitment to the highest standards of security, confidentiality, and availability.
             </p>
           </div>
          
          {/* Enterprise-Grade Security Section */}
          <div className="mb-6 p-6 rounded-xl bg-white border border-gray-200">
            <div className="flex items-center mb-6">
              <div className="w-12 h-12 bg-[var(--md-sys-color-primary)] rounded-lg flex items-center justify-center mr-3">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/>
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-1">Enterprise-Grade Security</h3>
                <p className="text-gray-600 text-sm">Advanced protection for your data</p>
              </div>
            </div>
            
            {/* Security Features - Single Row */}
            <div className="grid grid-cols-4 gap-3">
              {/* Data Encryption */}
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                <div className="flex items-center mb-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-2 flex-shrink-0"></div>
                  <h4 className="text-sm font-semibold text-gray-900 leading-tight">Data Encryption</h4>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">End-to-end encryption with AES-256 standards</p>
              </div>
              
              {/* MFA Security */}
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                <div className="flex items-center mb-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-2 flex-shrink-0"></div>
                  <h4 className="text-sm font-semibold text-gray-900 leading-tight">MFA Security</h4>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">Multi-factor authentication for enhanced security</p>
              </div>
              
              {/* 24/7 Monitoring */}
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                <div className="flex items-center mb-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-2 flex-shrink-0"></div>
                  <h4 className="text-sm font-semibold text-gray-900 leading-tight">24/7 Monitoring</h4>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">Continuous surveillance and threat detection</p>
              </div>
              
              {/* High Availability */}
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                <div className="flex items-center mb-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full mr-2 flex-shrink-0"></div>
                  <h4 className="text-sm font-semibold text-gray-900 leading-tight">High Availability</h4>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">99.9% uptime guarantee with redundancy</p>
              </div>
            </div>
          </div>
          
        </div>
        
        {/* Trusted Partners - Sticky Bottom */}
        <div className="mt-auto p-6 mb-6">
          <h3 className="text-sm font-semibold text-[--md-sys-color-primary] mb-4 text-center">Trusted by Industry Leaders</h3>
          <div className="flex items-center justify-center gap-12">
            <img 
              src="https://loyaltymethods.com/wp-content/uploads/2024/06/bp-logo-1.svg" 
              alt="BP Logo" 
              className="h-10 w-auto mr-8"
            />
            <img 
              src="https://loyaltymethods.com/wp-content/uploads/2024/06/Primary_YellowWhite-1.svg" 
              alt="Primary Logo" 
              className="h-10 w-28 mr-8"
            />
            <img 
              src="https://loyaltymethods.com/wp-content/uploads/2024/06/logo-color-mgmresorts-collapsed-1.svg" 
              alt="MGM Resorts Logo" 
              className="h-10 w-36 mr-8"
            />
            <img 
              src="https://loyaltymethods.com/wp-content/uploads/2024/06/Group-2-1.svg" 
              alt="Group Logo" 
              className="h-10 w-auto mr-8"
            />
          </div>
        </div>
      </div>
      
      {/* Right Column - Login Interface */}
      <div className="flex flex-col items-center justify-center p-8 relative pt-0 lg:w-2/5 min-h-screen">
        {/* Main Content */}
        <div className="flex flex-col items-center w-full -mt-36">
          {/* ReactorCX Logo */}
          <img
            className="mb-8 w-48 h-auto"
            src={logoImage}
            alt="ReactorCX mStudio"
          />
        
          
          {/* Form Card */}
          <div className="rounded-xl p-8 w-full max-w-md border border-gray-200 bg-gray-50">
            {/* Login Form */}
            {showForm === 'Login' && (
              <>
                <h2 className="text-xl text-black mb-6 text-center">Sign in to mStudio</h2>
                
                {error && (
                  <div className="text-red-600 text-sm mb-4 bg-red-50 p-3 rounded flex items-center">
                    <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <span>{error}</span>
                  </div>
                )}
                
                <form onSubmit={handleSubmit} className="login-form">
                  {/* Username/Email Input */}
                  <div className="mb-4">
                    <TextField
                      id="username"
                      label="Username or Email"
                      type="text"
                      value={username}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setUsername(e.target.value)
                      }
                      placeholder="Enter your username or email"
                      required
                    />
                  </div>

                  {/* Password Input */}
                  <div className="mb-2">
                    <TextField
                      id="password"
                      label="Password"
                      type="password"
                      value={password}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setPassword(e.target.value)
                      }
                      placeholder="Enter your password"
                      required
                    />
                  </div>
                  
                  {/* Remember Me Checkbox */}
                  <div className="mb-4">  
                    <Checkbox
                      label="Remember Me"
                      id="rememberMe"
                      checked={rememberMe}  
                      onChange={(checked: boolean) => setRememberMe(checked)}
                    />  
                  </div>

                  {/* Sign In Button */}
                  <Button
                    type="submit"
                    size="medium"
                    className="w-full"
                    disabled={submitting}
                  >
                    {submitting ? 'Signing in…' : 'Sign in'}
                  </Button>
                </form>
                
                {/* Links Section */}
                <div className="mt-6 flex flex-col md:flex-row items-center justify-between gap-2">
                  <a 
                    href="#" 
                    className="text-sm hover:underline cursor-pointer text-rds-primary font-medium" 
                    onClick={(e) => {
                      e.preventDefault();
                      goToForgotPassword();
                    }}
                  >
                    Forgot password?
                  </a>
                  
                  <a 
                    href="#" 
                    className="text-sm hover:underline cursor-pointer text-rds-primary font-medium"
                    onClick={(e) => {
                      e.preventDefault();
                      goToForgotUsername();
                    }}
                  >
                    Forgot username?
                  </a>
                </div>
              </>
            )}

            {/* Forgot Password Form */}
            {showForm === 'ForgotPassword' && (
              <>
                
                {error && (
                  <div className="text-red-600 text-sm mb-4 bg-red-50 p-3 rounded flex items-center">
                    <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <span>{error}</span>
                  </div>
                )}

                {infoMessage ? (
                  <div className="bg-orange-100 text-orange-700 text-sm p-4 mb-4 rounded flex items-start">
                    <svg className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <span>{infoMessage}</span>
                  </div>
                ) : (
                  <form onSubmit={handleResetPassword}>
                    <div className="mb-4">
                      <TextField
                        id="userID"
                        label="User ID"
                        type="text"
                        value={userID}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setUserID(e.target.value)
                        }
                        placeholder="Enter your User ID"
                        required
                      />
                    </div>

                    <Button
                      type="submit"
                      size="medium"
                      className="w-full"
                      disabled={submitting}
                    >
                      {submitting ? 'Resetting…' : 'Reset Password'}
                    </Button>
                  </form>
                )}

                {/* Links Section */}
                <div className="mt-6 flex flex-col md:flex-row items-center justify-between gap-2">
                  <a 
                    href="#" 
                    className="text-sm hover:underline cursor-pointer text-rds-primary font-medium" 
                    onClick={(e) => {
                      e.preventDefault();
                      goToLogin();
                    }}
                  >
                    Back to Login
                  </a>
                  
                  <a 
                    href="#" 
                    className="text-sm hover:underline cursor-pointer text-rds-primary font-medium"
                    onClick={(e) => {
                      e.preventDefault();
                      goToForgotUsername();
                    }}
                  >
                    Forgot username?
                  </a>
                </div>
              </>
            )}

            {/* Forgot Username Form */}
            {showForm === 'ForgotUsername' && (
              <>
                
                {error && (
                  <div className="text-red-600 text-sm mb-4 bg-red-50 p-3 rounded flex items-center">
                    <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <span>{error}</span>
                  </div>
                )}

                {infoMessage ? (
                  <div className="bg-orange-100 text-orange-700 text-sm p-4 mb-4 rounded flex items-start">
                    <svg className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <span>{infoMessage}</span>
                  </div>
                ) : (
                  <form onSubmit={handleGetUserId}>
                    <div className="mb-4">
                      <TextField
                        id="email"
                        label="Email"
                        type="email"
                        value={email}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setEmail(e.target.value)
                        }
                        placeholder="Enter your email address"
                        required
                      />
                    </div>

                    <Button
                      type="submit"
                      size="medium"
                      className="w-full"
                      disabled={submitting}
                    >
                      {submitting ? 'Sending…' : 'Send User ID'}
                    </Button>
                  </form>
                )}

                {/* Links Section */}
                <div className="mt-6 flex justify-center">
                  <a 
                    href="#" 
                    className="text-sm hover:underline cursor-pointer text-rds-primary font-medium" 
                    onClick={(e) => {
                      e.preventDefault();
                      goToLogin();
                    }}
                  >
                    Back to Login
                  </a>
                </div>
              </>
            )}
          </div>
        </div>
        
        {/* Footer - Sticky Bottom */}
        <div className="absolute bottom-0 left-0 right-0 p-8 text-center">
          <div className="flex items-center justify-center space-x-4 text-sm text-rds-primary font-medium mb-2">
            <a 
              href="#" 
              className="hover:underline cursor-pointer"
              onClick={(e) => e.preventDefault()}
            >
              Terms of service
            </a>
            <span>|</span>
            <a 
              href="#" 
              className="hover:underline cursor-pointer"
              onClick={(e) => e.preventDefault()}
            >
              Privacy policy
            </a>
            <span>|</span>
            <a 
              href="#" 
              className="hover:underline cursor-pointer"
              onClick={(e) => e.preventDefault()}
            >
              Contact us
            </a>
          </div>
          <p className="text-xs text-gray-500">© RCX mStudio 2025. All Rights Reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
