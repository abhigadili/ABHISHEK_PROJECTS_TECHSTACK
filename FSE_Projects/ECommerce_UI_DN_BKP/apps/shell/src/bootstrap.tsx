import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { configureLogger, installGlobalHandlers } from '@ecom/logger';
import { initPrefs } from './app/prefs';
import { session } from './app/session';
import { ToastProvider } from './app/toast';
import { App } from './app/App';

configureLogger({ minLevel: 'info', build: '1.0.0' });
installGlobalHandlers('shell');
initPrefs();
const root = createRoot(document.getElementById('root')!);
session.init().finally(() => {
  root.render(<StrictMode><ToastProvider><BrowserRouter><App /></BrowserRouter></ToastProvider></StrictMode>);
});
