
import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import AppLayout from './components/AppLayout/AppLayout';
import { SnackbarProvider } from './components/Snackbar/SnackbarContext';
import { LoaderProvider } from './components/Loader/LoaderContext';
import Spinner from './components/Loader/Spinner';

export const App: React.FC = () => {
  // const location = useLocation();
  const navigate = useNavigate();
  const isAuthenticated$ = useSelector((state: any) => state.auth?.isAuthenticated);
  const isLoggedInUser = !!sessionStorage.getItem("token");
  useEffect(() => {
    if (!isLoggedInUser && !isAuthenticated$ && location.pathname !== '/login') {
      navigate('/login');
    }
  }, [isLoggedInUser, isAuthenticated$, navigate]);

  return (
    <>
      <main className={isAuthenticated$ ? 'adjust-header-height' : ''}>
        <SnackbarProvider defaultPosition={{ vertical: 'bottom', horizontal: 'center' }} defaultDuration={5000}>
          <LoaderProvider>
            <Spinner/>
            <AppLayout></AppLayout>
          </LoaderProvider>
        </SnackbarProvider>
      </main>
    </>
  );
};