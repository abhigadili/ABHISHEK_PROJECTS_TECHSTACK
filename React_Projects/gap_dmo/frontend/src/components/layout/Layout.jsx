import React from 'react';
import { Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { fetchBrands } from '../../store/slices/brandsSlice';
import { fetchProducts } from '../../store/slices/productsSlice';
import { Container } from './Container';
import Header from './Header';

const Layout = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchBrands());
    dispatch(fetchProducts());
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-secondary-50">
      <Header />
      <main className="py-8">
        <Container>
          <Outlet />
        </Container>
      </main>
    </div>
  );
};

export default Layout;