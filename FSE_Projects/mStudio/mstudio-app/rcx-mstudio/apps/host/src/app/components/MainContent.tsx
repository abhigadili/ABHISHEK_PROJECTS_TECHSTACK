import { AuthGuard } from '@rcx-mstudio/shared-components';
import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Login } from '../pages/Login';
import { AuthSuccess } from '../pages/AuthSuccess';
import { Logout } from '../pages/Logout';
// Import AppConfigProvider to wrap auth components
import { AppConfigProvider } from '../../../../feedx/src/AppConfig';

const FeedX = React.lazy(() => import('feedx/Module'));
const Earn = React.lazy(() => import('earn/Module'));
const MCP = React.lazy(() => import('mcp/Module'));

const FeedXWrapper: React.FC = () => {
  return (
    <React.Suspense fallback={<div className="p-4">Loading FeedX...</div>}>
      <FeedX />
    </React.Suspense>
  );
};

const EarnWrapper: React.FC = () => {
  return (
    <React.Suspense fallback={<div className="p-4">Loading Earn...</div>}>
      <Earn />
    </React.Suspense>
  );
};

const MCPWrapper: React.FC = () => {
  return (
    <React.Suspense fallback={<div className="p-4">Loading MCP...</div>}>
      <MCP />
    </React.Suspense>
  );
};

export const MainContent: React.FC = () => {
  return (
    <Routes>
      {/* Auth Routes - Public - Wrapped with AppConfigProvider */}
      <Route path="/login" element={<AppConfigProvider><Login /></AppConfigProvider>} />
      <Route path="/auth-success" element={<AuthSuccess />} />
      <Route path="/logout" element={<Logout />} />

      {/* Default Route - Redirect to dashboard */}
      <Route path="/" element={<Navigate to="/earn/dashboard" replace />} />

      {/* FeedX Routes - Let feedx handle its own routing */}
      <Route
        path="/feedx/*"
        element={
          <AuthGuard>
            <FeedXWrapper />
          </AuthGuard>
        }
      />

      {/* Earn Routes - Let earn handle its own routing */}
      <Route
        path="/earn/*"
        element={
          <AuthGuard>
            <EarnWrapper />
          </AuthGuard>
        }
      />

      {/* Earn Routes - Let earn handle its own routing */}
      <Route
        path="/mcp/*"
        element={
          <AuthGuard>
            <MCPWrapper />
          </AuthGuard>
        }
      />
    </Routes>
  );
};

export default MainContent;
