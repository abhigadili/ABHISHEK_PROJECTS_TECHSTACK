import React, { useEffect } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import { Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/layout/Layout';
import { DashboardPage } from './pages/DashboardPage';
import NotFoundPage from './pages/NotFoundPage';
import OrdersReturnsPage from './pages/OrdersReturnsPage';
import ProductCatalogPage from './pages/ProductCatalogPage';
import ProductDetailPage from './pages/ProductDetailPage';
import RewardsPage from './pages/RewardsPage';
import ShoppingBagPage from './pages/ShoppingBagPage';
import { ensureAuthenticated } from './services/loginService';
import 'react-toastify/dist/ReactToastify.css';

export const LoyaltyContext = React.createContext({ loyaltyId: '1001', setLoyaltyId: () => { } });

function App() {
  const [loyaltyId, setLoyaltyId] = React.useState(
    localStorage.getItem('lid') ?? '1001'
  );
  const location = useLocation();

  // Initialize authentication on app load
  useEffect(() => {
    ensureAuthenticated().catch(console.error);
  }, []);

  // Dismiss all toasts when location changes
  useEffect(() => {
    toast.dismiss();
  }, [location]);

  return (
    <LoyaltyContext.Provider value={{ loyaltyId, setLoyaltyId }}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<DashboardPage />} />
          <Route path="products" element={<ProductCatalogPage />} />
          <Route path="products/:brand" element={<ProductCatalogPage />} />
          <Route path="products/:brand/:category" element={<ProductCatalogPage />} />
          <Route path="products/:brand/:category/:subcategory" element={<ProductCatalogPage />} />
          <Route path="product/:productId" element={<ProductDetailPage />} />
          <Route path="shopping-bag" element={<ShoppingBagPage />} />
          <Route path="purchase-history" element={<OrdersReturnsPage />} />
          <Route path="rewards" element={<RewardsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
      <ToastContainer
        position="bottom-center"
        autoClose={3000}
        hideProgressBar
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable={false}
        pauseOnHover
        theme="colored"
      />
    </LoyaltyContext.Provider>
  )
}

export default App