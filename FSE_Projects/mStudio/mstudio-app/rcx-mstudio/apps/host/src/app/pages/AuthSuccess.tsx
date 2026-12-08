// Modified AuthSuccess.tsx with additional debugging
import React, { useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { login, useAppDispatch } from '@rcx-mstudio/shared-components';
import axios from 'axios';
import { setPermissions } from '../../../../feedx/src/redux/slices/commonServiceSlice';
import { getRestUrl } from '@rcx-mstudio/shared-utils';
// This component handles successful Okta authentication redirects
export const AuthSuccess: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  // Use a ref to prevent multiple executions of effect logic
  const hasProcessedToken = useRef(false);
  
  // Check if we're in local development
  const isLocalDevelopment = false;
  
  // Log for debugging
  useEffect(() => {    
    // Prevent multiple executions
    if (hasProcessedToken.current) {
      console.log('Already processed token, skipping');
      return;
    }
    
    // Try multiple ways to get the token
    let token = null;
    
    // Try from hash first (fragment)
    if (location.hash && location.hash.length > 1) {
      console.log('Trying to extract token from hash');
      const hash = location.hash.substring(1);
      const hashParams = new URLSearchParams(hash);
      token = hashParams.get('token');
      console.log('Token from hash:', token ? 'Found' : 'Not found');
    }
    
    // If not in hash, try from search params
    if (!token && location.search) {
      console.log('Trying to extract token from search params');
      const searchParams = new URLSearchParams(location.search);
      token = searchParams.get('token');
      console.log('Token from search params:', token ? 'Found' : 'Not found');
    }
    
    if (token) {
      console.log('Token found! Marking as processed to prevent loops');
      hasProcessedToken.current = true;
      
      // Store the token
      localStorage.setItem('token', token);
      sessionStorage.setItem('token', token);
      
      // Decode token to extract user information
      try {
        // This is a simple decode - in production use a proper JWT decoder
        const payload = JSON.parse(atob(token.split('.')[1]));
        const username = payload.sub || payload.email;
        
        localStorage.setItem('user', username);
        sessionStorage.setItem('user', username);
        
        const org = username.split('/')[0];
        localStorage.setItem('org', org);
        sessionStorage.setItem('org', org);
        
        // Fetch permissions from backend now that we have the token
        const apiBaseUrl = isLocalDevelopment ? 'http://localhost:8080' : `${getRestUrl()}`;

        axios.get(
          `${apiBaseUrl}/api/acl/permissions`,
          {
            headers: { Authorization: `Bearer ${token}` },
            params: {
              locale: 'en',
              offset: String(-new Date().getTimezoneOffset()),
            },
          }
        ).then(response => {
          const permissions = response.data?.permissions || {};
          
          // Store permissions in Redux store
          dispatch(setPermissions({ permissions }));
          
          // Update authentication state
          dispatch(login());
          
          // Get return URL or navigate to default location
          const returnUrl = sessionStorage.getItem('returnUrl');
          if (returnUrl) {
            sessionStorage.removeItem('returnUrl');
            navigate(returnUrl);
          } else {
            navigate('/earn/dashboard');
          }
        }).catch(error => {
          console.error('Failed to fetch permissions', error);
          // Clear storage if permissions check fails
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          localStorage.removeItem('org');
          sessionStorage.removeItem('token');
          sessionStorage.removeItem('user');
          sessionStorage.removeItem('org');
          navigate('/login?error=permission_error');
        });
      } catch (error) {
        console.error('Failed to process authentication token', error);
        navigate('/login?error=invalid_token');
      }
    } else {
      console.error('No token found in URL hash or search params');
      // Don't redirect if no token found - might be first render
      navigate('/login?error=no_token');
    }
  }, [dispatch, location.hash, navigate]);
  
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <h2 className="text-xl mb-2">Authentication Successful</h2>
        <p>Redirecting you to the application...</p>
      </div>
    </div>
  );
};

export default AuthSuccess;