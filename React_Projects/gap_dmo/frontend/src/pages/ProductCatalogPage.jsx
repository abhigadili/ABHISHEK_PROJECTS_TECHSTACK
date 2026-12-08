import React from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Navigation } from '../components/layout/Navigation';
import { ProductCard } from '../components/products/ProductCard';
import { PageHeader } from '../components/shared/PageHeader';

export default function ProductCatalogPage() {
  const allProducts = useSelector(state => state.products.items);
  const { brand = 'GAP', category } = useParams();

  const filteredProducts = allProducts.filter(product =>
    product.ext?.brand === brand && (!category || product.category === category)
  );

  return (
    <div>
      <Navigation />

      <div className="py-8">
        <PageHeader
          title={`${brand}${category ? ` - ${category}` : ''}`}
          description={`${filteredProducts.length} products found`}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.length > 0 ? (
            filteredProducts.map(product => (
              <ProductCard key={product.sku} product={product} />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-600">No products found matching your criteria.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}