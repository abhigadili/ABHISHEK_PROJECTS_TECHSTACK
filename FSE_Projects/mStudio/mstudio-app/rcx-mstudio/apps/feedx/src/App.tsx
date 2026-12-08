import './styles.css';
import React from 'react';
import { useSelector } from 'react-redux';
import AppLayout from './components/AppLayout/AppLayout';
import PermissionInitializer from './components/PermissionInitializer';
import { LoaderProvider } from './components/Loader/LoaderContext';
import Spinner from './components/Loader/Spinner';
import { SnackbarProvider } from './components/Snackbar/SnackbarContext';

import { MatDialogProvider, useMatDialog } from './components/common/MatDialog/MatDialogService';
import { NavigationProvider } from './contexts/NavigationContext';
import ConfirmationDialog from './components/common/ConfirmationDialog/ConfirmationDialog';
import { ThemeProvider } from '@lm-org/rds';
import '@lm-org/rds/css';
import './index.scss';

// Wrapper component to access MatDialog service
const AppWithNavigation: React.FC = () => {
  const matDialog = useMatDialog();

  return (
    <NavigationProvider matDialog={matDialog} ConfirmationDialog={ConfirmationDialog}>
      <SnackbarProvider
        defaultDuration={5000}
        defaultPosition="bottom-center"
      >
        <LoaderProvider>
          <PermissionInitializer />
          <Spinner />
          <AppLayout></AppLayout>
        </LoaderProvider>
      </SnackbarProvider>
    </NavigationProvider>
  );
};

export const App: React.FC = () => {
  return (
    <main>
      <ThemeProvider>
        <MatDialogProvider>
          <AppWithNavigation />
        </MatDialogProvider>
      </ThemeProvider>
    </main>
  );
};
