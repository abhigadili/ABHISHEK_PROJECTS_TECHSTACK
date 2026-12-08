import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../../store/slices/cartSlice';
import { Card } from '../shared/Card';
import { Button } from '../shared/Button';
import { showToast } from '../shared/Toast';
import { usePointsToDollars } from '../../hooks/usePointsToDollars';
import { formatCurrency } from '../../utils/formatter';
import { clearRetunCartItems } from '../../store/slices/cartSlice'; 


export function ProductCard({ product }) {
  const dispatch = useDispatch();
  const { selectedLocation } = useSelector(state => state.location);
  const { pointsToCad } = usePointsToDollars();

  useEffect(() => {
    dispatch(clearRetunCartItems());
  }, [dispatch]);

  const handleAddToCart = (e) => {
    e.preventDefault();
    dispatch(addToCart(product));
    showToast.success('Product added to bag successfully');
  };

  return (
    <Card className="flex flex-col h-full">
      <div className="aspect-auto">
        <img
          src={product.url}
          alt={product.name}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="p-4 flex flex-col h-[180px]">
        <h3 className="text-lg font-medium mb-2 line-clamp-2 h-[56px]">
          {product.name}
        </h3>
        <div className="mt-auto">
          <p className="text-lg font-semibold h-[48px]">
            {
              (selectedLocation?.country === 'Canada' && pointsToCad) ? (
                <div>
                  CA{formatCurrency(product.cost / ((pointsToCad) / 100))}
                  <span className="ml-2 text-sm text-gray-500">
                    (USD {formatCurrency(product.cost)})
                  </span>
                </div>
              ) : (
                formatCurrency(product.cost)
              )}
          </p>
          <Button
            variant="primary"
            className="w-full"
            onClick={handleAddToCart}
          >
            Add to Bag
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default ProductCard