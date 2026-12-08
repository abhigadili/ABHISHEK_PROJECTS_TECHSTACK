import { LicenseInfo } from "@mui/x-license";
import { ReduxProvider } from '@rcx-mstudio/shared-components';
import { StrictMode } from 'react';
import * as ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AppConfigProvider } from '../../feedx/src/AppConfig';
import './styles.css';
import App from './app/app';

LicenseInfo.setLicenseKey(
  "6a1be39584058fed2e9c105ae0a03872Tz0xMTUzMTEsRT0xNzgyNjkxMTk5MDAwLFM9cHJvLExNPXN1YnNjcmlwdGlvbixQVj1RMy0yMDI0LEtWPTI="
);
const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <StrictMode>
    <ReduxProvider>
      <BrowserRouter>
        <AppConfigProvider>
          <App />
        </AppConfigProvider>
      </BrowserRouter>
    </ReduxProvider>
  </StrictMode>
);
