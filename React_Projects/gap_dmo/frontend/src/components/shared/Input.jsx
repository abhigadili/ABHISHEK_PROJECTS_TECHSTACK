import React from 'react';

export function Input({ 
  label,
  helper,
  error,
  className = '',
  ...props 
}) {
  return (
    <div className="w-full">
      {label && (
        <label className="form-label">
          {label}
        </label>
      )}
      <input
        className={`form-input ${error ? 'border-error-500 focus:border-error-500 focus:ring-error-500' : ''} ${className}`}
        {...props}
      />
      {helper && !error && (
        <p className="form-helper">{helper}</p>
      )}
      {error && (
        <p className="form-error">{error}</p>
      )}
    </div>
  );
}