import React from 'react';

export const Logout: React.FC = () => {
  const handleLoginClick = (e: React.MouseEvent) => {
    e.preventDefault();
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