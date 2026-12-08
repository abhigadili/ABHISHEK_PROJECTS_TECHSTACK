import './index.scss';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { AppConfigProvider } from './AppConfig';
import { store, persistor } from './redux/store';
import { loadAppConfig } from './services/configService';

// Load initial configuration from backend endpoint
try {
  console.log('Loading application configuration from backend...');
  await loadAppConfig();
  console.log('Application configuration loaded successfully');
} catch (error) {
  console.error('Failed to load application configuration:', error);
  // We're not using default config anymore - let the app components handle the error state
  console.warn('Configuration must be loaded from backend - application may have limited functionality');
  // You could consider showing an error screen here if configuration is critical
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    {persistor ? (
      <PersistGate loading={null} persistor={persistor}>
        <BrowserRouter>
          <AppConfigProvider>
            <React.StrictMode>
              <App />
            </React.StrictMode>
          </AppConfigProvider>
        </BrowserRouter>
      </PersistGate>
    ) : (
      <BrowserRouter>
        <AppConfigProvider>
          <React.StrictMode>
            <App />
          </React.StrictMode>
        </AppConfigProvider>
      </BrowserRouter>
    )}
  </Provider>
);
