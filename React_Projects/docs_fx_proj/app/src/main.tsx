import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './redux/store';
import { AppConfigProvider } from './AppConfig';
import { loadAppConfig } from './services/configService';
import { App } from './App';
import '@/index.scss';
import { BrowserRouter } from 'react-router-dom';
import { MatDialogProvider } from './components/common/MatDialog/MatDialogService';

await loadAppConfig();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
  <AppConfigProvider>
    <Provider store={store}>
      <React.StrictMode>
      <MatDialogProvider>
        <App />
        </MatDialogProvider>
      </React.StrictMode>
    </Provider>
  </AppConfigProvider>
  </BrowserRouter>
);
