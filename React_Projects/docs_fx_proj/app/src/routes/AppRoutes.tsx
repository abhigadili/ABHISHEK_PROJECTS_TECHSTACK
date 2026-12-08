import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from '../pages/Dashboard/Dashboard';
import LoginPage from '../pages/Login/LoginPage';
import LogoutPage from '../pages/Logout/LogoutPage';
import NotFound from '@/pages/NotFound/NotFoundPage';
import ConnectionsTable from '@/pages/connections/ConnectionsTable';
import ConnectionCreateTemplate from '@/pages/connections/ConnectionCreateTemplate';
import ResetPassword from '@/pages/ResetPassword/ResetPassword';
import CreateIntegration from '@/pages/integration/CreateIntegration';
import UserProfilePage from '@/pages/UserProfile/UserProfilePage';
import RunHistory from '@/pages/RunHistory/RunHistory';
import TemplatesComponent from '@/pages/Templates/Template';
import Partner from '@/pages/Partner/Partner';
import CreatePartner from '@/pages/Partner/CreatePartner';
import IntegrationComponent from '@/pages/integration/Integration';
import CreateTemplate from '@/pages/Templates/CreateTemplate';
import CreateUser from '@/pages/Partner/CreateUser';
import PrivateRoute from '@/guards/PrivateRoute';
import ViewIntegrationComponent from '@/pages/integration/ViewIntegration';

const AppRoutes: React.FC = () => {

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/logout" element={<LogoutPage />} />

      <Route path="/dashboard" element={
        <PrivateRoute isAuthGaurdReq={true}>
          <Dashboard />
        </PrivateRoute>}
      />

      <Route path="/user-profile" element={
        <PrivateRoute isAuthGaurdReq={true}>
          <UserProfilePage />
        </PrivateRoute>}
      />

      <Route path="/resetPassword" element={<ResetPassword />} />

      <Route path="/integrations">
        <Route index element={<Navigate to="list" replace />} />
        <Route path="list" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <IntegrationComponent />
          </PrivateRoute>
        }
        />
        <Route path="view" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <ViewIntegrationComponent />
          </PrivateRoute>
        }
        />
        <Route path="create" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <CreateIntegration />
          </PrivateRoute>
        }
        />
        <Route path="detail/:id" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <CreateIntegration />
          </PrivateRoute>
        }
        />
        <Route path="edit/:id" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <CreateIntegration />
          </PrivateRoute>
        }
        />
      </Route>

      <Route path="/run-history" element={
        <PrivateRoute isRouteGaurdReq={true}>
          <RunHistory />
        </PrivateRoute>}
      />

      <Route path="/templates">
        <Route index element={<Navigate to="list" replace />} />
        <Route path="list" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <TemplatesComponent />
          </PrivateRoute>
        }
        />
        <Route path="detail/:id" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <CreateTemplate />
          </PrivateRoute>
        }
        />
        <Route path="create" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <CreateTemplate />
          </PrivateRoute>
        }
        />
        <Route path="edit/:id" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <CreateTemplate />
          </PrivateRoute>
        }
        />
      </Route>

      <Route path="/partners">
        <Route index element={<Navigate to="list" replace />}
        />
        <Route path="list" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <Partner />
          </PrivateRoute>
        }
        />
        <Route path="create" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <CreatePartner />
          </PrivateRoute>
        }
        />
        <Route path="edit/:id" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <CreatePartner />
          </PrivateRoute>
        }
        />
        <Route path="detail/:id" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <CreatePartner />
          </PrivateRoute>
        }
        />
      </Route>

      <Route path="/users">
        <Route path="create" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <CreateUser />
          </PrivateRoute>
        }
        />
        <Route path="edit/:id" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <CreateUser />
          </PrivateRoute>
        }
        />
        <Route path="detail/:id" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <CreateUser />
          </PrivateRoute>
        }
        />
      </Route>

      <Route path="/connections">
        <Route index element={<Navigate to="list" replace />} />
        <Route path="list" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <ConnectionsTable />
          </PrivateRoute>
        }
        />
        <Route path="create" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <ConnectionCreateTemplate />
          </PrivateRoute>
        }
        />
        <Route path="edit/:id" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <ConnectionCreateTemplate />
          </PrivateRoute>
        }
        />
        <Route path="detail/:id" element={
          <PrivateRoute isRouteGaurdReq={true}>
            <ConnectionCreateTemplate />
          </PrivateRoute>
        }
        />
      </Route>

      <Route path="/page-not-found" element={<NotFound />} />
      <Route path="*" element={<Navigate to="/page-not-found" replace />} />



      {/* <Route path="integrations" element={<IntegrationRoutes />}>
        <Route index element={<Navigate to="list" replace />} />
        <Route path="list" element={<IntegrationComponent />} />
        <Route path="create" element={<CreateIntegration />} />

        <Route path="edit/:id" element={<CreateIntegration />} />
        <Route path="detail/:id" element={<CreateIntegration />} />
      </Route>

      <Route path="/templates">
        <Route index element={<Navigate to="/templates/list" replace />} />
        <Route path="list" element={isLoggedIn() ? <TemplatesComponent /> : <Navigate to="/login" replace />} />
        <Route path="detail/:id" element={isLoggedIn() ? <CreateTemplate /> : <Navigate to="/login" replace />} />
        <Route path="create" element={isLoggedIn() ? <CreateTemplate /> : <Navigate to="/login" replace />} />
        <Route path="edit/:id" element={isLoggedIn() ? <CreateTemplate /> : <Navigate to="/login" replace />} />
      </Route>

      <Route path="/partners" element={isLoggedIn() ? <Partner /> : <Navigate to="/login" replace />} />
      <Route path="/partners/create" element={isLoggedIn() ? <CreatePartner /> : <Navigate to="/login" replace />} />
      <Route path="/partners/edit/:id" element={isLoggedIn() ? <CreatePartner /> : <Navigate to="/login" replace />} />
      <Route path="/partners/detail/:id" element={isLoggedIn() ? <CreatePartner /> : <Navigate to="/login" replace />} />

      <Route path="/users">
        <Route index element={<Navigate to="/users/create" replace />} />
        <Route path="create" element={<CreateUser />} />
        <Route path="edit/:id" element={isLoggedIn() ? <CreateUser /> : <Navigate to="/login" replace />} />
        <Route path="detail/:id" element={isLoggedIn() ? <CreateUser /> : <Navigate to="/login" replace />} />
      </Route>

      <Route path="connections" element={<Connections />}>
        <Route index element={<Navigate to="list" replace />} />
        <Route path="list" element={<ConnectionsTable />} />
        <Route path="create" element={<ConnectionCreateTemplate />} />
        <Route path="edit/:id" element={<ConnectionCreateTemplate />} />
        <Route path="detail/:id" element={<ConnectionCreateTemplate />} />
      </Route> */}


    </Routes>
  );
};

export default AppRoutes;