import { Navigate, Route, Routes } from 'react-router-dom';
import { Empty } from '@ecom/ui-react';
import { Home } from './Home';
import { Catalog } from './Catalog';
import { ProductPage } from './Product';
import { Categories, MyReviews, Wishlist } from './Lists';

export function App() {
  return <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/products" element={<Catalog />} />
    <Route path="/product/:id" element={<ProductPage />} />
    <Route path="/categories" element={<Categories />} />
    <Route path="/wishlist" element={<Wishlist />} />
    <Route path="/my-reviews" element={<MyReviews />} />
    <Route path="/index.html" element={<Navigate to="/" replace />} />
    <Route path="*" element={<div className="container page"><Empty icon="search" title="Page not found" /></div>} />
  </Routes>;
}
