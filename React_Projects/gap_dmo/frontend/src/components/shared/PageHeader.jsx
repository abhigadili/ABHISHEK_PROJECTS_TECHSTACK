import React from 'react';

export function PageHeader({ 
  title, 
  description,
  className = '' 
}) {
  return (
    <div className={`mb-2 ${className}`}>
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-2xl font-semibold text-secondary-900">{title}</h1>
        {description && (
          <p className="text-secondary-600">{description}</p>
        )}
      </div>
    </div>
  );
}