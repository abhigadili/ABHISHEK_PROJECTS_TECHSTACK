import { createBrowserRouter, Navigate } from 'react-router-dom';
import App from '../App';
import ErrorBoundary from '../components/ErrorBoundary';
import DashboardPage from '../pages/DashboardPage';
import LoginPage from '../pages/LoginPage';
import PromoPoliciesPage from '../pages/PromoPolicies';
import NotFoundPage from '../pages/NotFoundPage';
import { PoliciesPage } from '../pages/PoliciesPage';
import { CreatePolicyPage } from '../pages/CreatePolicyPage';

export const router = createBrowserRouter([

  {
    path: '/',
    element: (
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    ),
    errorElement: <ErrorBoundary />,
    children: [
      {
        index: true, // Default route
        element: <Navigate to="/login" replace />
      },
      {
        path: 'login',
        element: <LoginPage />
      },
      {
        path: 'dashboard',
        element: <DashboardPage />
      },
      {
        path: 'members',
        element: <div className="flex p-4"><p className="text-gray-500 p-6"> Member Page content yet to be updated</p> </div>
      },
      {
        path: 'rules',
        element: <div className="flex p-4"><p className="text-gray-500 p-6"> Rules Page content yet to be updated</p> </div>
      },
      {
        path: 'analytics',
        element: <div className="flex p-4"><p className="text-gray-500 p-6"> Analytics Page content yet to be updated</p> </div>
      },
      {
        path: 'other',
        element: <div className="flex p-4"><p className="text-gray-500 p-6"> Other Page content yet to be updated</p> </div>
      },
      {
        path: 'profile',
        element: <div className="flex p-4"><p className="text-gray-500 p-6"> Profile Page content yet to be updated</p> </div>
      },
      {
        path: 'settings',
        element: <div className="flex p-4"><p className="text-gray-500 p-6"> Settings Page content yet to be updated</p> </div>
      },
      {
        path: 'help',
        element: <div className="flex p-4"><p className="text-gray-500 p-6"> Help Page content yet to be updated</p> </div>
      },
      {
        path: 'policies',
        element: <PoliciesPage />
      },
      {
        path: 'policies/create-policy',
        element: <CreatePolicyPage onBack={()=>{}}/>
      },
      {
        path: 'policies/edit/:id',
        element: <PromoPoliciesPage />
      },
      {
        path: 'notfound',
        element: <NotFoundPage />
      },
      {
        path: '*',
        element: <Navigate to="/notfound" replace />
      }
    ]
  }
])