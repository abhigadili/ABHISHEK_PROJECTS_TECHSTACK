import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../services/auth/useAuth';

const Logout: React.FC = () => {
  const { logoutUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Perform logout when component mounts
    const performLogout = async () => {
      try {
        await logoutUser();
        // Clear Redux store and session storage
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
        sessionStorage.removeItem('org');
        sessionStorage.removeItem('RCX_username');
        sessionStorage.removeItem('userLimits');
        sessionStorage.removeItem('idtoken');
      } catch (error) {
        console.error('Error during logout:', error);
      }
    };

    performLogout();
  }, [logoutUser]);

  // Handle login link click to ensure we really clear everything
  const handleLoginClick = (e: React.MouseEvent) => {
    e.preventDefault();
    // Clear any remaining authentication data
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('org');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('org');
    
    // Force reload to the login page to ensure complete auth reset
    window.location.href = '/login';
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen text-center">
      <p className="mb-4">Successfully Logged Out from the Application</p>
      <p>
        Click{' '}
        <a href="#" onClick={handleLoginClick} className="text-blue-600 hover:underline">
          here
        </a>{' '}
        to re-login
      </p>
    </div>
  );
};

export default Logout;
