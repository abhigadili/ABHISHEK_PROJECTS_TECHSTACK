import AuthWrapper from './components/AuthWrapper';
import { AppProvider } from './context/AppContext';
import ErrorDisplay from './components/ErrorDisplay';
import LoadingOverlay from './components/LoadingOverlay';
import useAxiosInterceptor from './interceptor/TokenInterceptor';
import { Outlet } from 'react-router-dom';

export default function App() {
  useAxiosInterceptor();

  return (
    <AppProvider>
      <AuthWrapper>
        <div> {/* Ensure parent takes full height */}
          <ErrorDisplay />
          <LoadingOverlay />
          <main> {/* Allow it to take remaining space */}
          <Outlet />
          </main>
        </div>
      </AuthWrapper>
    </AppProvider>
  );
}

