import React from 'react';

export function ProductPrice({ 
  price, 
  originalPrice,
  className = '' 
}) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="text-lg font-semibold">${price?.toFixed(2)}</span>
      {originalPrice && originalPrice > price && (
        <span className="text-gray-500 line-through text-sm">
          ${originalPrice.toFixed(2)}
        </span>
      )}
    </div>
  );
}