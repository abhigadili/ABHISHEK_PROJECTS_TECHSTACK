import React from 'react';

export function Card({
  children,
  header,
  footer,
  className = '',
  ...props
}) {
  return (
    <div className={`bg-white rounded-lg border border-secondary-200 shadow-sm overflow-hidden ${className}`} {...props}>
      {header && (
        <div className="px-6 py-3 border-b border-secondary-200 bg-secondary-50">
          {header}
        </div>
      )}
      <div>
        {children}
      </div>
      {footer && (
        <div className="px-6 py-3 border-t border-secondary-200 bg-secondary-50">
          {footer}
        </div>
      )}
    </div>
  );
}