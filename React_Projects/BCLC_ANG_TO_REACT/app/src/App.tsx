import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';

const App = () => {
  const { isAuthenticated, initialize } = useAuth();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (!isAuthenticated) {
    return <div className="loader">Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        {/* aaa */}
        {/*<Route path="purchase-history" element={<PurchaseHistory />} />
        <Route path="rewards" element={<Rewards />} />
        <Route path="purchase" element={<Purchase />} />
        <Route path="page-not-found" element={<PageNotFound />} />*/}
        <Route path="*" element={<Navigate to="/page-not-found" replace />} />
      </Route>
    </Routes>
  );
};

export default App;