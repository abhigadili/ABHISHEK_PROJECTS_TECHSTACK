import React from 'react';

export function ProductImage({ 
  src, 
  alt,
  className = '' 
}) {
  return (
    <div className={`relative aspect-square overflow-hidden ${className}`}>
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
    </div>
  );
}