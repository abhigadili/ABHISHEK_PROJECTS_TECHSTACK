import React from 'react';

export function PageHeader({ 
  title, 
  description,
  className = '' 
}) {
  return (
    <div className={`mb-8 ${className}`}>
      <h1 className="text-2xl font-semibold text-gray-900 mb-2">{title}</h1>
      {description && (
        <p className="text-gray-600">{description}</p>
      )}
    </div>
  );
}